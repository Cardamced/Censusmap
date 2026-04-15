import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

/**
 * DTOs du module Communes.
 * Encadrent les paramètres de requête et les réponses API publiques.
 */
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

export class CommuneResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: "45234" })
  codeInsee: string;

  @ApiProperty({ example: "Orléans" })
  nom: string;

  @ApiPropertyOptional({
    example: {
      type: "MultiPolygon",
      coordinates: [],
    },
  })
  geom?: Record<string, unknown> | null;
}

export class CommuneDetailResponseDto extends CommuneResponseDto {
  @ApiProperty({
    example: {
      minLat: 47.8,
      maxLat: 47.95,
      minLon: 1.85,
      maxLon: 1.98,
    },
  })
  bbox: {
    minLat: number;
    maxLat: number;
    minLon: number;
    maxLon: number;
  };
}

export class PaginatedCommunesResponseDto {
  @ApiProperty({ type: [CommuneResponseDto] })
  data: CommuneResponseDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 100 })
  limit: number;

  @ApiProperty({ example: 42 })
  total: number;
}

export class CommuneQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: "Filtre par nom (recherche partielle)",
    example: "Orléans",
  })
  @IsOptional()
  @IsString()
  nom?: string;
}
