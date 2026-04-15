import { Controller, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import {
  CommuneDetailResponseDto,
  CommuneQueryDto,
  PaginatedCommunesResponseDto,
} from "./communes.dto";
import { CommunesService } from "./communes.service";

/**
 * Contrôleur HTTP du module communes.
 * Expose les endpoints de liste et de détail pour le frontend.
 */
@ApiTags("Communes")
@Controller("communes")
export class CommunesController {
  constructor(private readonly communesService: CommunesService) {}

  @Get()
  @ApiOperation({ summary: "Liste des communes disponibles" })
  @ApiResponse({ status: 200, type: PaginatedCommunesResponseDto })
  findAll(
    @Query() query: CommuneQueryDto,
  ): Promise<PaginatedCommunesResponseDto> {
    return this.communesService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Détails et bbox d'une commune" })
  @ApiParam({ name: "id", type: Number })
  @ApiResponse({ status: 200, type: CommuneDetailResponseDto })
  @ApiResponse({ status: 404, description: "Commune introuvable" })
  findOne(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<CommuneDetailResponseDto> {
    return this.communesService.findOne(id);
  }
}
