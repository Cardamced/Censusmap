import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Commune } from "./commune.entity";
import {
  CommuneDetailResponseDto,
  CommuneQueryDto,
  CommuneResponseDto,
  PaginatedCommunesResponseDto,
} from "./communes.dto";

/**
 * Service métier des communes.
 * Fournit la liste paginée et le détail avec bbox PostGIS.
 */
@Injectable()
export class CommunesService {
  constructor(
    @InjectRepository(Commune)
    private readonly communeRepo: Repository<Commune>,
  ) {}

  async findAll(query: CommuneQueryDto): Promise<PaginatedCommunesResponseDto> {
    const qb = this.communeRepo.createQueryBuilder("commune");

    if (query.nom) {
      qb.where("commune.nom ILIKE :nom", { nom: `%${query.nom}%` });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [communes, total] = await qb.getManyAndCount();
    const data: CommuneResponseDto[] = communes.map((c) => this.toDto(c));

    return { data, page: query.page, limit: query.limit, total };
  }

  async findOne(id: number): Promise<CommuneDetailResponseDto> {
    const commune = await this.communeRepo.findOne({ where: { id } });

    if (!commune) {
      throw new NotFoundException(`Commune #${id} introuvable`);
    }

    /**
     * La bbox est calculée côté PostGIS pour plus de précision.
     * Si la géométrie est absente, on retourne une bbox nulle.
     */
    let bbox: CommuneDetailResponseDto["bbox"] = {
      minLat: 0,
      maxLat: 0,
      minLon: 0,
      maxLon: 0,
    };

    if (commune.geom) {
      const raw = await this.communeRepo.query<
        Array<{
          min_lat: string;
          max_lat: string;
          min_lon: string;
          max_lon: string;
        }>
      >(
        `SELECT
           ST_YMin(geom::geometry) AS min_lat,
           ST_YMax(geom::geometry) AS max_lat,
           ST_XMin(geom::geometry) AS min_lon,
           ST_XMax(geom::geometry) AS max_lon
         FROM communes WHERE id = $1`,
        [id],
      );

      if (raw.length > 0) {
        bbox = {
          minLat: parseFloat(raw[0].min_lat),
          maxLat: parseFloat(raw[0].max_lat),
          minLon: parseFloat(raw[0].min_lon),
          maxLon: parseFloat(raw[0].max_lon),
        };
      }
    }

    return { ...this.toDto(commune), bbox };
  }

  private toDto(commune: Commune): CommuneResponseDto {
    return {
      id: commune.id,
      codeInsee: commune.codeInsee,
      nom: commune.nom,
    };
  }
}
