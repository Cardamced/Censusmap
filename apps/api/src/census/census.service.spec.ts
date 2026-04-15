import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { Recensement } from "./recensement.entity";
import { CensusService } from "./census.service";

/**
 * Tests unitaires du service census.
 * Couvre filtres, mobilité, ménage et voisinage PostGIS.
 */

// ─── Données de test ──────────────────────────────────────────────────────────

const makePerson = (overrides: Partial<Recensement> = {}): Recensement =>
  Object.assign(new Recensement(), {
    id: 1,
    year: 1896,
    communeId: 1,
    commune: null,
    householdId: "45234-1896-0001",
    personRef: "pid-DUPONT-JEAN-1851",
    familyName: "Dupont",
    givenName: "Jean",
    age: 45,
    profession: "Menuisier",
    street: "Rue de Bourgogne",
    houseNumber: "12",
    isHeadOfHousehold: true,
    lat: 47.9025,
    lon: 1.909,
    source: "FranceArchives",
    createdAt: new Date(),
    ...overrides,
  });

// ─── Mocks TypeORM ────────────────────────────────────────────────────────────

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
  getMany: jest.fn(),
  getRawMany: jest.fn(),
};

const mockRepo = {
  createQueryBuilder: jest.fn(() => mockQueryBuilder),
  find: jest.fn(),
  findAndCount: jest.fn(),
};

const mockDataSource = {
  query: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("CensusService", () => {
  let service: CensusService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CensusService,
        { provide: getRepositoryToken(Recensement), useValue: mockRepo },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<CensusService>(CensusService);
  });

  describe("findAll", () => {
    it("retourne les personnes paginées", async () => {
      const person = makePerson();
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[person], 1]);

      const result = await service.findAll({
        communeId: 1,
        year: 1896,
        page: 1,
        limit: 100,
      });

      expect(result.total).toBe(1);
      expect(result.data[0].familyName).toBe("Dupont");
      expect(result.data[0].coordinates).toEqual({ lat: 47.9025, lon: 1.909 });
    });

    it("retourne coordinates: null pour une personne sans lat/lon", async () => {
      const person = makePerson({ lat: null, lon: null });
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[person], 1]);

      const result = await service.findAll({
        communeId: 1,
        year: 1896,
        page: 1,
        limit: 100,
      });

      expect(result.data[0].coordinates).toBeNull();
    });

    it("retourne un tableau vide si aucun résultat", async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      const result = await service.findAll({
        communeId: 1,
        year: 1800,
        page: 1,
        limit: 100,
      });

      expect(result.total).toBe(0);
      expect(result.data).toHaveLength(0);
    });
  });

  describe("findYears", () => {
    it("retourne les années triées pour une commune", async () => {
      mockQueryBuilder.getRawMany.mockResolvedValue([
        { year: "1872" },
        { year: "1896" },
        { year: "1911" },
      ]);

      const result = await service.findYears({ communeId: 1 });

      expect(result.years).toEqual([1872, 1896, 1911]);
      expect(result.communeId).toBe(1);
    });
  });

  describe("findByPersonRef", () => {
    it("retourne toutes les entrées d'un individu", async () => {
      const p1 = makePerson({ year: 1896 });
      const p2 = makePerson({ id: 2, year: 1911, street: "Rue Royale" });
      mockRepo.findAndCount.mockResolvedValue([[p1, p2], 2]);

      const result = await service.findByPersonRef("pid-DUPONT-JEAN-1851");

      expect(result.total).toBe(2);
      expect(
        result.data.every((p) => p.personRef === "pid-DUPONT-JEAN-1851"),
      ).toBe(true);
    });

    it("lève une NotFoundException pour un personRef inconnu", async () => {
      mockRepo.findAndCount.mockResolvedValue([[], 0]);

      await expect(service.findByPersonRef("pid-INCONNU")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("findMobility", () => {
    it("retourne la trajectoire triée chronologiquement", async () => {
      const commune = { id: 1, codeInsee: "45234", nom: "Orléans", geom: null };
      const p1 = makePerson({ year: 1896, commune: commune as never });
      const p2 = makePerson({
        id: 2,
        year: 1911,
        street: "Rue Royale",
        commune: commune as never,
      });
      mockQueryBuilder.getMany.mockResolvedValue([p1, p2]);

      const result = await service.findMobility("pid-DUPONT-JEAN-1851");

      expect(result.personRef).toBe("pid-DUPONT-JEAN-1851");
      const years = result.trajectory.map((t) => t.year);
      expect(years).toEqual([...years].sort((a, b) => a - b));
    });

    it("lève une NotFoundException pour un personRef inconnu", async () => {
      mockQueryBuilder.getMany.mockResolvedValue([]);

      await expect(service.findMobility("pid-INCONNU")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("findHousehold", () => {
    it("retourne tous les membres d'un ménage", async () => {
      const head = makePerson({ isHeadOfHousehold: true });
      const spouse = makePerson({
        id: 2,
        familyName: "Dupont",
        givenName: "Marie",
        isHeadOfHousehold: false,
      });
      mockRepo.find.mockResolvedValue([head, spouse]);

      const result = await service.findHousehold("45234-1896-0001");

      expect(result.members).toHaveLength(2);
      expect(result.householdId).toBe("45234-1896-0001");
    });

    it("identifie le chef de ménage", async () => {
      const head = makePerson({ isHeadOfHousehold: true });
      mockRepo.find.mockResolvedValue([head]);

      const result = await service.findHousehold("45234-1896-0001");
      const headMember = result.members.find((m) => m.isHeadOfHousehold);

      expect(headMember?.role).toBe("Chef de ménage");
    });

    it("lève une NotFoundException pour un ménage inconnu", async () => {
      mockRepo.find.mockResolvedValue([]);

      await expect(service.findHousehold("INCONNU-0000")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("findNeighbors", () => {
    it("retourne les voisins depuis PostGIS", async () => {
      mockDataSource.query
        .mockResolvedValueOnce([{ count: "2" }])
        .mockResolvedValueOnce([
          {
            id: "1",
            year: "1896",
            household_id: "45234-1896-0001",
            person_ref: "pid-DUPONT-JEAN-1851",
            family_name: "Dupont",
            given_name: "Jean",
            street: "Rue de Bourgogne",
            house_number: "12",
            lat: "47.9025",
            lon: "1.909",
            source: "FranceArchives",
            distance_meters: "120.5",
          },
        ]);

      const result = await service.findNeighbors({
        lat: 47.9025,
        lon: 1.909,
        radius: 500,
        year: 1896,
        page: 1,
        limit: 100,
      });

      expect(result.total).toBe(2);
      expect(result.radiusMeters).toBe(500);
      expect(result.data[0].distanceMeters).toBe(121);
    });
  });
});

describe("CensusService", () => {
  let service: CensusService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CensusService],
    }).compile();

    service = module.get<CensusService>(CensusService);
  });

  describe("findAll", () => {
    it("retourne les personnes pour une année et commune données", () => {
      const result = service.findAll({
        communeId: 1,
        year: 1896,
        page: 1,
        limit: 100,
      });
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.data.every((p) => p.year === 1896)).toBe(true);
    });

    it("filtre par rue", () => {
      const result = service.findAll({
        communeId: 1,
        year: 1896,
        street: "Bourgogne",
        page: 1,
        limit: 100,
      });
      expect(
        result.data.every((p) => p.street.toLowerCase().includes("bourgogne")),
      ).toBe(true);
    });

    it("retourne un tableau vide si aucun résultat", () => {
      const result = service.findAll({
        communeId: 1,
        year: 1800,
        page: 1,
        limit: 100,
      });
      expect(result.total).toBe(0);
      expect(result.data).toHaveLength(0);
    });

    it("pagine correctement les résultats", () => {
      const result = service.findAll({
        communeId: 1,
        year: 1896,
        page: 1,
        limit: 1,
      });
      expect(result.data).toHaveLength(1);
      expect(result.limit).toBe(1);
    });
  });

  describe("findYears", () => {
    it("retourne les années pour une commune connue", () => {
      const result = service.findYears({ communeId: 1 });
      expect(result.years).toContain(1896);
      expect(result.communeId).toBe(1);
    });

    it("retourne un tableau vide pour une commune sans données", () => {
      const result = service.findYears({ communeId: 999 });
      expect(result.years).toHaveLength(0);
    });
  });

  describe("findByPersonRef", () => {
    it("retourne toutes les entrées d'un individu", () => {
      const result = service.findByPersonRef("pid-DUPONT-JEAN-1851");
      expect(result.total).toBeGreaterThan(0);
      expect(
        result.data.every((p) => p.personRef === "pid-DUPONT-JEAN-1851"),
      ).toBe(true);
    });

    it("lève une NotFoundException pour un personRef inconnu", () => {
      expect(() => service.findByPersonRef("pid-INCONNU")).toThrow(
        NotFoundException,
      );
    });
  });

  describe("findMobility", () => {
    it("retourne la trajectoire triée chronologiquement", () => {
      const result = service.findMobility("pid-DUPONT-JEAN-1851");
      expect(result.personRef).toBe("pid-DUPONT-JEAN-1851");
      const years = result.trajectory.map((t) => t.year);
      expect(years).toEqual([...years].sort((a, b) => a - b));
    });

    it("lève une NotFoundException pour un personRef inconnu", () => {
      expect(() => service.findMobility("pid-INCONNU")).toThrow(
        NotFoundException,
      );
    });
  });

  describe("findHousehold", () => {
    it("retourne tous les membres d'un ménage", () => {
      const result = service.findHousehold("45234-1896-0001");
      expect(result.members.length).toBeGreaterThan(0);
      expect(result.householdId).toBe("45234-1896-0001");
    });

    it("identifie le chef de ménage", () => {
      const result = service.findHousehold("45234-1896-0001");
      const head = result.members.find((m) => m.isHeadOfHousehold);
      expect(head).toBeDefined();
      expect(head?.role).toBe("Chef de ménage");
    });

    it("lève une NotFoundException pour un ménage inconnu", () => {
      expect(() => service.findHousehold("INCONNU-0000")).toThrow(
        NotFoundException,
      );
    });
  });

  describe("findNeighbors", () => {
    it("retourne les ménages dans le rayon", () => {
      const result = service.findNeighbors({
        lat: 47.9025,
        lon: 1.909,
        radius: 500,
        year: 1896,
        page: 1,
        limit: 100,
      });
      expect(result.radiusMeters).toBe(500);
      expect(result.data.every((n) => n.distanceMeters <= 500)).toBe(true);
    });

    it("trie les résultats par distance croissante", () => {
      const result = service.findNeighbors({
        lat: 47.9025,
        lon: 1.909,
        radius: 2000,
        year: 1896,
        page: 1,
        limit: 100,
      });
      const distances = result.data.map((n) => n.distanceMeters);
      expect(distances).toEqual([...distances].sort((a, b) => a - b));
    });
  });
});
