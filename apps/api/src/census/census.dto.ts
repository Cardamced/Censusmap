import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsLatitude,
  IsLongitude,
  MinLength,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
} from "class-validator";

/**
 * DTOs de validation/serialization pour le module Census.
 * Ces classes cadrent les paramètres d'entrée et les réponses JSON.
 */

// ─── Pagination ────────────────────────────────────────────────────────────────

export class PaginationQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 100, minimum: 1, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit: number = 100;
}

// ─── Query DTOs ────────────────────────────────────────────────────────────────

export class CensusQueryDto extends PaginationQueryDto {
  @ApiProperty({ description: "Identifiant de la commune", example: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  communeId: number;

  @ApiProperty({ description: "Année de recensement", example: 1896 })
  @Type(() => Number)
  @IsInt()
  @Min(1836)
  @Max(1936)
  year: number;

  @ApiPropertyOptional({
    description: "Filtre par nom de rue",
    example: "Rue de Bourgogne",
  })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiPropertyOptional({ description: "Filtre par nom de famille" })
  @IsOptional()
  @IsString()
  familyName?: string;

  @ApiPropertyOptional({ description: "Filtre par prénom" })
  @IsOptional()
  @IsString()
  givenName?: string;
}

/** Paramètres de récupération des années disponibles d'une commune. */
export class CensusYearsQueryDto {
  @ApiProperty({ description: "Identifiant de la commune", example: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  communeId: number;
}

/** Paramètres de recherche spatiale des ménages voisins. */
export class NeighborsQueryDto extends PaginationQueryDto {
  @ApiProperty({ description: "Latitude WGS84", example: 47.9025 })
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @ApiProperty({ description: "Longitude WGS84", example: 1.909 })
  @Type(() => Number)
  @IsLongitude()
  lon: number;

  @ApiPropertyOptional({
    description: "Rayon en mètres (100–2000)",
    default: 500,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(100)
  @Max(2000)
  radius: number = 500;

  @ApiProperty({ description: "Année de recensement", example: 1896 })
  @Type(() => Number)
  @IsInt()
  @Min(1836)
  @Max(1936)
  year: number;
}

/** Paramètres de recherche d'un individu par nom/prénom. */
export class PersonSearchQueryDto {
  @ApiProperty({
    description: "Texte de recherche (nom ou prénom), min 3 caractères",
    example: "dupont",
  })
  @IsString()
  @MinLength(3)
  q: string;

  @ApiPropertyOptional({
    description: "Filtre optionnel par identifiant de commune",
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  communeId?: number;

  @ApiPropertyOptional({
    description: "Filtre optionnel par année de recensement",
    example: 1896,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1836)
  @Max(1936)
  year?: number;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}

// ─── Response DTOs ─────────────────────────────────────────────────────────────

export class CoordinatesDto {
  @ApiProperty({ example: 47.9025 })
  lat: number;

  @ApiProperty({ example: 1.909 })
  lon: number;
}

/** Projection publique d'un enregistrement recensement. */
export class PersonResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1896 })
  year: number;

  @ApiProperty({ example: "45234-1896-0042" })
  householdId: string;

  @ApiProperty({ example: "pid-1836-DUPONT-JEAN" })
  personRef: string;

  @ApiProperty({ example: "Dupont" })
  familyName: string;

  @ApiProperty({ example: "Jean" })
  givenName: string;

  @ApiPropertyOptional({ example: 45 })
  age: number | null;

  @ApiPropertyOptional({ example: "Menuisier" })
  profession: string | null;

  @ApiProperty({ example: "Rue de Bourgogne" })
  street: string;

  @ApiPropertyOptional({ example: "12" })
  houseNumber: string | null;

  @ApiProperty({ example: true })
  isHeadOfHousehold: boolean;

  @ApiPropertyOptional({ type: CoordinatesDto })
  coordinates: CoordinatesDto | null;

  @ApiPropertyOptional({ example: "FranceArchives" })
  source: string | null;
}

export class PaginatedPersonsResponseDto {
  @ApiProperty({ type: [PersonResponseDto] })
  data: PersonResponseDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 100 })
  limit: number;

  @ApiProperty({ example: 23 })
  total: number;
}

export class CensusYearsResponseDto {
  @ApiProperty({ example: 1 })
  communeId: number;

  @ApiProperty({ example: [1836, 1851, 1872, 1896, 1911, 1926, 1936] })
  years: number[];
}

export class MobilityPointDto {
  @ApiProperty({ example: 1896 })
  year: number;

  @ApiPropertyOptional({ type: CoordinatesDto })
  coordinates: CoordinatesDto | null;

  @ApiProperty({ example: "Rue de Bourgogne" })
  street: string;

  @ApiProperty({ example: "Orléans" })
  commune: string;
}

export class MobilityResponseDto {
  @ApiProperty({ example: "pid-1836-DUPONT-JEAN" })
  personRef: string;

  @ApiProperty({ type: [MobilityPointDto] })
  trajectory: MobilityPointDto[];
}

export class HouseholdMemberDto extends PersonResponseDto {
  @ApiPropertyOptional({ example: "Conjoint(e)" })
  role: string | null;
}

export class HouseholdResponseDto {
  @ApiProperty({ example: "45234-1896-0042" })
  householdId: string;

  @ApiProperty({ example: 1896 })
  year: number;

  @ApiProperty({ example: "Rue de Bourgogne" })
  street: string;

  @ApiProperty({ example: "Orléans" })
  commune: string;

  @ApiPropertyOptional({ type: CoordinatesDto })
  coordinates: CoordinatesDto | null;

  @ApiProperty({ type: [HouseholdMemberDto] })
  members: HouseholdMemberDto[];
}

/** Projection d'un chef de ménage voisin dans un rayon donné. */
export class NeighborHouseholdDto {
  @ApiProperty({ example: "45234-1896-0043" })
  householdId: string;

  @ApiProperty({ example: "Rue de Bourgogne" })
  street: string;

  @ApiPropertyOptional({ example: "14" })
  houseNumber: string | null;

  @ApiProperty({ type: CoordinatesDto })
  coordinates: CoordinatesDto;

  @ApiProperty({ description: "Distance en mètres", example: 120 })
  distanceMeters: number;

  @ApiProperty({ example: "Martin" })
  headFamilyName: string;

  @ApiProperty({ example: "Pierre" })
  headGivenName: string;
}

export class PaginatedNeighborsResponseDto {
  @ApiProperty({ type: [NeighborHouseholdDto] })
  data: NeighborHouseholdDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 100 })
  limit: number;

  @ApiProperty({ example: 8 })
  total: number;

  @ApiProperty({ example: 500 })
  radiusMeters: number;
}

/** Ligne de résultat de recherche d'individu. */
export class PersonSearchResultDto {
  @ApiProperty({ example: "pid-DUPONT-JEAN-1851" })
  personRef: string;

  @ApiProperty({ example: "45234-1896-0042" })
  householdId: string;

  @ApiProperty({ example: "Dupont" })
  family_name: string;

  @ApiProperty({ example: "Jean" })
  given_name: string;

  @ApiProperty({ example: 1896 })
  year: number;

  @ApiProperty({ example: "Orleans" })
  commune: string;

  @ApiProperty({ example: "Rue de Bourgogne" })
  street: string;

  @ApiPropertyOptional({ example: 47.9025 })
  lat: number | null;

  @ApiPropertyOptional({ example: 1.909 })
  lon: number | null;
}

export class PaginatedPersonSearchResponseDto {
  @ApiProperty({ type: [PersonSearchResultDto] })
  data: PersonSearchResultDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 12 })
  total: number;
}
