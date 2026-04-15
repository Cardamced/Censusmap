/** Types partagés pour les rues et géométries linéaires. */
/** Rue d'une commune, telle qu'exposée dans les réponses API. */
export interface RueDto {
  id: number;
  communeId: number | null;
  nom: string | null;
  /** GeoJSON LineString si chargé via ST_AsGeoJSON. */
  geom?: Record<string, unknown> | null;
}
