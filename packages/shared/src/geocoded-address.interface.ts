/** Types partagés pour le cache de géocodage d'adresses. */
/** Entrée de cache de géocodage. */
export interface GeocodedAddressDto {
  id: number;
  communeId: number | null;
  street: string | null;
  houseNumberMin: number | null;
  houseNumberMax: number | null;
  lat: number | null;
  lon: number | null;
  source: string | null;
}
