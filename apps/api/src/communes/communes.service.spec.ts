import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Commune } from "./commune.entity";
import { CommunesService } from "./communes.service";

/**
 * Tests unitaires du service communes.
 * Valident pagination, filtrage et gestion d'erreurs métier.
 */

// ─── Données de test ──────────────────────────────────────────────────────────

const makeCommune = (overrides: Partial<Commune> = {}): Commune =>
  Object.assign(new Commune(), {
    id: 1,
    codeInsee: "45234",
    nom: "Orléans",
    geom: null,
    recensements: [],
    rues: [],
    ...overrides,
  });

// ─── Mocks TypeORM ────────────────────────────────────────────────────────────

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
};

const mockRepo = {
  createQueryBuilder: jest.fn(() => mockQueryBuilder),
  findOne: jest.fn(),
  query: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("CommunesService", () => {
  let service: CommunesService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommunesService,
        { provide: getRepositoryToken(Commune), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<CommunesService>(CommunesService);
  });

  describe("findAll", () => {
    it("retourne la liste paginée des communes", async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[makeCommune()], 1]);

      const result = await service.findAll({ page: 1, limit: 100 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.data[0].nom).toBe("Orléans");
    });

    it("pagine correctement", async () => {
      const communes = [
        makeCommune(),
        makeCommune({ id: 2, codeInsee: "75056", nom: "Paris" }),
      ];
      mockQueryBuilder.getManyAndCount.mockResolvedValue([
        communes.slice(0, 1),
        2,
      ]);

      const result = await service.findAll({ page: 1, limit: 1 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(2);
    });
  });

  describe("findOne", () => {
    it("retourne une commune avec bbox PostGIS", async () => {
      mockRepo.findOne.mockResolvedValue(
        makeCommune({ geom: "MOCK_GEOM" as never }),
      );
      mockRepo.query.mockResolvedValue([
        { min_lat: "47.8", max_lat: "47.95", min_lon: "1.85", max_lon: "1.98" },
      ]);

      const result = await service.findOne(1);

      expect(result.id).toBe(1);
      expect(result.bbox.minLat).toBe(47.8);
      expect(result.bbox.maxLon).toBe(1.98);
    });

    it("retourne une bbox zéro si la commune n'a pas de géométrie", async () => {
      mockRepo.findOne.mockResolvedValue(makeCommune({ geom: null }));

      const result = await service.findOne(1);

      expect(result.bbox).toEqual({
        minLat: 0,
        maxLat: 0,
        minLon: 0,
        maxLon: 0,
      });
    });

    it("lève une NotFoundException pour un id inconnu", async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });
});

describe("CommunesService", () => {
  let service: CommunesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CommunesService],
    }).compile();

    service = module.get<CommunesService>(CommunesService);
  });

  describe("findAll", () => {
    it("retourne la liste paginée des communes", () => {
      const result = service.findAll({ page: 1, limit: 100 });
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.total).toBeGreaterThan(0);
    });

    it("filtre par nom", () => {
      const result = service.findAll({ nom: "Orléans", page: 1, limit: 100 });
      expect(
        result.data.every((c) => c.nom.toLowerCase().includes("orléans")),
      ).toBe(true);
    });

    it("pagine correctement", () => {
      const result = service.findAll({ page: 1, limit: 2 });
      expect(result.data).toHaveLength(2);
    });
  });

  describe("findOne", () => {
    it("retourne une commune par son id", () => {
      const result = service.findOne(1);
      expect(result.id).toBe(1);
      expect(result.bbox).toBeDefined();
    });

    it("lève une NotFoundException pour un id inconnu", () => {
      expect(() => service.findOne(999)).toThrow(NotFoundException);
    });
  });
});
