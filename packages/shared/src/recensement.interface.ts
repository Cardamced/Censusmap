import type { Coordinates } from "./commune.interface";

/**
 * Types de contrat pour les endpoints recensement.
 * Utilisés par les services API et les composants React.
 */

/** Individu issu d'un recensement, tel qu'exposé dans les réponses API. */
export interface RecensementDto {
  id: number;
  year: number;
  householdId: string | null;
  personRef: string | null;
  familyName: string | null;
  givenName: string | null;
  age: number | null;
  profession: string | null;
  street: string | null;
  houseNumber: string | null;
  isHeadOfHousehold: boolean;
  coordinates: Coordinates | null;
  source: string | null;
}

export interface PaginatedRecensementsDto {
  /** Ensemble paginé d'individus pour une requête census. */
  data: RecensementDto[];
  page: number;
  limit: number;
  total: number;
}

/** Point de la trajectoire géographique d'un individu. */
export interface MobilityPointDto {
  year: number;
  coordinates: Coordinates | null;
  street: string | null;
  commune: string;
}

export interface MobilityDto {
  /** Référence métier stable de l'individu suivi sur plusieurs années. */
  personRef: string;
  /** Trajectoire triée chronologiquement. */
  trajectory: MobilityPointDto[];
}

/** Membre d'un ménage avec son rôle. */
export interface HouseholdMemberDto extends RecensementDto {
  role: string | null;
}

export interface HouseholdDto {
  /** Identifiant métier du ménage (year-commune-n). */
  householdId: string;
  year: number;
  street: string | null;
  commune: string;
  coordinates: Coordinates | null;
  members: HouseholdMemberDto[];
}

/** Ménage voisin dans un rayon géographique. */
export interface NeighborHouseholdDto {
  householdId: string;
  street: string | null;
  houseNumber: string | null;
  coordinates: Coordinates;
  distanceMeters: number;
  headFamilyName: string | null;
  headGivenName: string | null;
}

export interface PaginatedNeighborsDto {
  /** Liste paginée des ménages voisins autour d'un point. */
  data: NeighborHouseholdDto[];
  page: number;
  limit: number;
  total: number;
  radiusMeters: number;
}

/** Résultat de recherche d'individu (US-04). */
export interface PersonSearchResultDto {
  personRef: string;
  householdId: string;
  family_name: string;
  given_name: string;
  year: number;
  commune: string;
  street: string;
  lat: number | null;
  lon: number | null;
}

export interface PaginatedPersonSearchDto {
  data: PersonSearchResultDto[];
  page: number;
  limit: number;
  total: number;
}
