import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import {
  CensusQueryDto,
  PersonSearchQueryDto,
  PaginatedPersonSearchResponseDto,
  CensusYearsQueryDto,
  CensusYearsResponseDto,
  HouseholdResponseDto,
  MobilityResponseDto,
  NeighborsQueryDto,
  PaginatedNeighborsResponseDto,
  PaginatedPersonsResponseDto,
} from "./census.dto";
import { CensusService } from "./census.service";

/**
 * Contrôleur HTTP du module census.
 * Route les requêtes REST vers les traitements métier du service.
 */
@ApiTags("Census")
@Controller("census")
export class CensusController {
  constructor(private readonly censusService: CensusService) {}

  @Get("search")
  @ApiOperation({
    summary: "Recherche d'un individu par nom/prénom",
    description:
      "Recherche insensible à la casse via ILIKE sur family_name et given_name. Filtres optionnels: communeId, year.",
  })
  @ApiResponse({ status: 200, type: PaginatedPersonSearchResponseDto })
  searchPersons(
    @Query() query: PersonSearchQueryDto,
  ): Promise<PaginatedPersonSearchResponseDto> {
    return this.censusService.searchPersons(query);
  }

  @Get()
  @ApiOperation({
    summary: "Personnes/ménages d'une commune pour une année donnée",
    description:
      "Filtres optionnels : street, familyName, givenName. Résultats paginés.",
  })
  @ApiResponse({ status: 200, type: PaginatedPersonsResponseDto })
  findAll(
    @Query() query: CensusQueryDto,
  ): Promise<PaginatedPersonsResponseDto> {
    return this.censusService.findAll(query);
  }

  @Get("years")
  @ApiOperation({
    summary: "Années de recensement disponibles pour une commune",
  })
  @ApiResponse({ status: 200, type: CensusYearsResponseDto })
  findYears(
    @Query() query: CensusYearsQueryDto,
  ): Promise<CensusYearsResponseDto> {
    return this.censusService.findYears(query);
  }

  @Get("neighbors")
  @ApiOperation({
    summary: "Ménages dans un rayon géographique",
    description:
      "Utilise ST_DWithin (PostGIS). Rayon en mètres (100–2000, défaut 500).",
  })
  @ApiResponse({ status: 200, type: PaginatedNeighborsResponseDto })
  findNeighbors(
    @Query() query: NeighborsQueryDto,
  ): Promise<PaginatedNeighborsResponseDto> {
    return this.censusService.findNeighbors(query);
  }

  @Get("person/:personRef")
  @ApiOperation({ summary: "Toutes les entrées de recensement d'un individu" })
  @ApiParam({
    name: "personRef",
    description: "Identifiant stable inter-années",
    example: "pid-DUPONT-JEAN-1851",
  })
  @ApiResponse({ status: 200, type: PaginatedPersonsResponseDto })
  @ApiResponse({ status: 404, description: "Individu introuvable" })
  findByPersonRef(
    @Param("personRef") personRef: string,
  ): Promise<PaginatedPersonsResponseDto> {
    return this.censusService.findByPersonRef(personRef);
  }

  @Get("person/:personRef/mobility")
  @ApiOperation({
    summary: "Trajectoire géographique d'un individu entre recensements",
  })
  @ApiParam({ name: "personRef", example: "pid-DUPONT-JEAN-1851" })
  @ApiResponse({ status: 200, type: MobilityResponseDto })
  @ApiResponse({ status: 404, description: "Individu introuvable" })
  findMobility(
    @Param("personRef") personRef: string,
  ): Promise<MobilityResponseDto> {
    return this.censusService.findMobility(personRef);
  }

  @Get("household/:householdId")
  @ApiOperation({ summary: "Composition complète d'un ménage" })
  @ApiParam({ name: "householdId", example: "45234-1896-0001" })
  @ApiResponse({ status: 200, type: HouseholdResponseDto })
  @ApiResponse({ status: 404, description: "Ménage introuvable" })
  findHousehold(
    @Param("householdId") householdId: string,
  ): Promise<HouseholdResponseDto> {
    return this.censusService.findHousehold(householdId);
  }
}
