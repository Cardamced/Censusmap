/**
 * Types de contrat pour les endpoints communes.
 * Ces interfaces sont partagées entre backend et front.
 */
/** Coordonnées géographiques WGS84 (EPSG:4326). */
export interface Coordinates {
  lat: number;
  lon: number;
}

/** Bounding-box d'une zone géographique. */
export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

/** Commune telle qu'exposée dans les réponses API. */
export interface CommuneDto {
  id: number;
  codeInsee: string;
  nom: string;
  geom?: Record<string, unknown> | null;
}

export interface CommuneDetailDto extends CommuneDto {
  /** Emprise géographique utilisée pour centrer/zoomer la carte. */
  bbox: BoundingBox;
}

export interface PaginatedCommunesDto {
  /** Liste paginée de communes côté API. */
  data: CommuneDto[];
  page: number;
  limit: number;
  total: number;
}
