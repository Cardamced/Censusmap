import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { Recensement } from "./recensement.entity";
import {
  CensusQueryDto,
  PersonSearchQueryDto,
  PersonSearchResultDto,
  PaginatedPersonSearchResponseDto,
  CensusYearsQueryDto,
  CensusYearsResponseDto,
  CoordinatesDto,
  HouseholdMemberDto,
  HouseholdResponseDto,
  MobilityResponseDto,
  NeighborsQueryDto,
  PaginatedNeighborsResponseDto,
  PaginatedPersonsResponseDto,
  PersonResponseDto,
} from "./census.dto";

/**
 * Service métier du module Census.
 * Il centralise les requêtes recensement (filtres, mobilité, ménage, voisinage).
 */

// ─── Type pour les résultats bruts PostGIS ────────────────────────────────────

interface NeighborRawRow {
  id: string;
  year: string;
  household_id: string | null;
  person_ref: string | null;
  family_name: string | null;
  given_name: string | null;
  street: string | null;
  house_number: string | null;
  lat: string | null;
  lon: string | null;
  source: string | null;
  distance_meters: string;
}

interface YearRow {
  year: string;
}

interface PersonSearchRawRow {
  personRef: string | null;
  householdId: string | null;
  family_name: string | null;
  given_name: string | null;
  year: string;
  commune: string | null;
  street: string | null;
  lat: string | null;
  lon: string | null;
}

// ─── Service ──────────────────────────────────────────────────────────────────

@Injectable()
export class CensusService {
  constructor(
    @InjectRepository(Recensement)
    private readonly recensementRepo: Repository<Recensement>,
    private readonly dataSource: DataSource,
  ) {}

  /** Recherche paginée d'individus via ILIKE sur nom et prénom. */
  async searchPersons(
    query: PersonSearchQueryDto,
  ): Promise<PaginatedPersonSearchResponseDto> {
    const qb = this.recensementRepo
      .createQueryBuilder("r")
      .leftJoin("r.commune", "commune")
      .where("(r.familyName ILIKE :term OR r.givenName ILIKE :term)", {
        term: `%${query.q.trim()}%`,
      });

    if (query.communeId) {
      qb.andWhere("r.communeId = :communeId", { communeId: query.communeId });
    }
    if (query.year) {
      qb.andWhere("r.year = :year", { year: query.year });
    }

    const total = await qb.getCount();

    const rows = await qb
      .select([
        'r.personRef AS "personRef"',
        'r.householdId AS "householdId"',
        'r.familyName AS "family_name"',
        'r.givenName AS "given_name"',
        'r.year AS "year"',
        'commune.nom AS "commune"',
        'r.street AS "street"',
        'r.lat AS "lat"',
        'r.lon AS "lon"',
      ])
      .orderBy("r.year", "DESC")
      .addOrderBy("r.familyName", "ASC")
      .addOrderBy("r.givenName", "ASC")
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getRawMany<PersonSearchRawRow>();

    const data: PersonSearchResultDto[] = rows.map((row) => ({
      personRef: row.personRef ?? "",
      householdId: row.householdId ?? "",
      family_name: row.family_name ?? "",
      given_name: row.given_name ?? "",
      year: parseInt(row.year, 10),
      commune: row.commune ?? "",
      street: row.street ?? "",
      lat: row.lat != null ? parseFloat(row.lat) : null,
      lon: row.lon != null ? parseFloat(row.lon) : null,
    }));

    return {
      data,
      page: query.page,
      limit: query.limit,
      total,
    };
  }

  /** Liste paginée des personnes pour une commune/année avec filtres optionnels. */
  async findAll(query: CensusQueryDto): Promise<PaginatedPersonsResponseDto> {
    const qb = this.recensementRepo
      .createQueryBuilder("r")
      .where("r.communeId = :communeId", { communeId: query.communeId })
      .andWhere("r.year = :year", { year: query.year });

    if (query.street) {
      qb.andWhere("r.street ILIKE :street", { street: `%${query.street}%` });
    }
    if (query.familyName) {
      qb.andWhere("r.familyName ILIKE :familyName", {
        familyName: `%${query.familyName}%`,
      });
    }
    if (query.givenName) {
      qb.andWhere("r.givenName ILIKE :givenName", {
        givenName: `%${query.givenName}%`,
      });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [rows, total] = await qb.getManyAndCount();
    return {
      data: rows.map((r) => this.toPersonDto(r)),
      page: query.page,
      limit: query.limit,
      total,
    };
  }

  /** Renvoie les années disponibles pour une commune donnée. */
  async findYears(query: CensusYearsQueryDto): Promise<CensusYearsResponseDto> {
    const rows = await this.recensementRepo
      .createQueryBuilder("r")
      .select("DISTINCT r.year", "year")
      .where("r.communeId = :communeId", { communeId: query.communeId })
      .orderBy("r.year", "ASC")
      .getRawMany<YearRow>();

    return {
      communeId: query.communeId,
      years: rows.map((row) => parseInt(row.year, 10)),
    };
  }

  /** Historique complet d'un individu basé sur sa référence métier stable. */
  async findByPersonRef(
    personRef: string,
  ): Promise<PaginatedPersonsResponseDto> {
    const [rows, total] = await this.recensementRepo.findAndCount({
      where: { personRef },
      order: { year: "ASC" },
    });

    if (total === 0) {
      throw new NotFoundException(
        `Aucun individu trouvé pour la référence "${personRef}"`,
      );
    }

    return {
      data: rows.map((r) => this.toPersonDto(r)),
      page: 1,
      limit: total,
      total,
    };
  }

  /** Trajectoire géographique d'un individu à travers les recensements. */
  async findMobility(personRef: string): Promise<MobilityResponseDto> {
    const rows = await this.recensementRepo
      .createQueryBuilder("r")
      .leftJoinAndSelect("r.commune", "commune")
      .where("r.personRef = :personRef", { personRef })
      .orderBy("r.year", "ASC")
      .getMany();

    if (rows.length === 0) {
      throw new NotFoundException(
        `Aucun individu trouvé pour la référence "${personRef}"`,
      );
    }

    const trajectory = rows.map((r) => ({
      year: r.year,
      coordinates:
        r.lat != null && r.lon != null ? { lat: r.lat, lon: r.lon } : null,
      street: r.street ?? "",
      commune: r.commune?.nom ?? "",
    }));

    return { personRef, trajectory };
  }

  /** Détail d'un ménage: membre chef + composition complète. */
  async findHousehold(householdId: string): Promise<HouseholdResponseDto> {
    const members = await this.recensementRepo.find({
      where: { householdId },
      relations: ["commune"],
      order: { isHeadOfHousehold: "DESC" },
    });

    if (members.length === 0) {
      throw new NotFoundException(`Ménage "${householdId}" introuvable`);
    }

    const head = members.find((m) => m.isHeadOfHousehold) ?? members[0];

    const householdMembers: HouseholdMemberDto[] = members.map((m) => ({
      ...this.toPersonDto(m),
      role: m.isHeadOfHousehold ? "Chef de ménage" : "Membre",
    }));

    const coordinates: CoordinatesDto | null =
      head.lat != null && head.lon != null
        ? { lat: head.lat, lon: head.lon }
        : null;

    return {
      householdId,
      year: head.year,
      street: head.street ?? "",
      commune: head.commune?.nom ?? "",
      coordinates,
      members: householdMembers,
    };
  }

  /** Recherche de ménages voisins dans un rayon métrique via PostGIS. */
  async findNeighbors(
    query: NeighborsQueryDto,
  ): Promise<PaginatedNeighborsResponseDto> {
    /**
     * Requête PostGIS ST_DWithin sur les chefs de ménage géolocalisés.
     *
     * On projette en géographie (::geography) pour que le rayon soit en mètres.
     * L'index GiST sur ST_SetSRID(ST_MakePoint(lon, lat), 4326) est utilisé.
     */
    const countRows = await this.dataSource.query<Array<{ count: string }>>(
      `SELECT COUNT(*) AS count
       FROM recensement
       WHERE year = $1
         AND is_head_of_household = TRUE
         AND lat IS NOT NULL
         AND lon IS NOT NULL
         AND ST_DWithin(
               ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography,
               ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography,
               $4
             )`,
      [query.year, query.lon, query.lat, query.radius],
    );

    const total = parseInt(countRows[0]?.count ?? "0", 10);

    const rows = await this.dataSource.query<NeighborRawRow[]>(
      `SELECT
         id,
         year,
         household_id,
         person_ref,
         family_name,
         given_name,
         street,
         house_number,
         lat,
         lon,
         source,
         ST_Distance(
           ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography,
           ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography
         ) AS distance_meters
       FROM recensement
       WHERE year = $1
         AND is_head_of_household = TRUE
         AND lat IS NOT NULL
         AND lon IS NOT NULL
         AND ST_DWithin(
               ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography,
               ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography,
               $4
             )
       ORDER BY distance_meters ASC
       LIMIT $5 OFFSET $6`,
      [
        query.year,
        query.lon,
        query.lat,
        query.radius,
        query.limit,
        (query.page - 1) * query.limit,
      ],
    );

    const data = rows
      .filter((row) => row.lat != null && row.lon != null)
      .map((row) => ({
        householdId: row.household_id ?? "",
        street: row.street ?? "",
        houseNumber: row.house_number,
        coordinates: {
          lat: parseFloat(row.lat as string),
          lon: parseFloat(row.lon as string),
        },
        distanceMeters: Math.round(parseFloat(row.distance_meters)),
        headFamilyName: row.family_name ?? "",
        headGivenName: row.given_name ?? "",
      }));

    return {
      data,
      page: query.page,
      limit: query.limit,
      total,
      radiusMeters: query.radius,
    };
  }

  // ─── Mapper entité → DTO ───────────────────────────────────────────────────

  /** Convertit une entité TypeORM Recensement vers le DTO public API. */
  private toPersonDto(r: Recensement): PersonResponseDto {
    return {
      id: r.id,
      year: r.year,
      householdId: r.householdId ?? "",
      personRef: r.personRef ?? "",
      familyName: r.familyName ?? "",
      givenName: r.givenName ?? "",
      age: r.age,
      profession: r.profession,
      street: r.street ?? "",
      houseNumber: r.houseNumber,
      isHeadOfHousehold: r.isHeadOfHousehold,
      coordinates:
        r.lat != null && r.lon != null ? { lat: r.lat, lon: r.lon } : null,
      source: r.source,
    };
  }
}
