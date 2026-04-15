import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { LatLngExpression } from "leaflet";
import { useEffect, useState } from "react";
import type { RecensementDto } from "@censusmaps/shared";
import "leaflet/dist/leaflet.css";

/**
 * Ce composant affiche la carte Leaflet et les marqueurs de ménages
 * pour une commune et une année données.
 */

interface MapViewerProps {
  communeId: number;
  year: number;
  focusPoint?: { lat: number; lon: number } | null;
  onHouseholdSelect?: (householdId: string) => void;
}

/** Helper interne pour recentrer la carte lors d'une recherche. */
const RecenterMap: React.FC<{ center: LatLngExpression | null }> = ({ center }) => {
  const map = useMap();

  useEffect(() => {
    if (!center) return;
    map.flyTo(center, 16, { duration: 0.8 });
  }, [center, map]);

  return null;
};

export const MapViewer: React.FC<MapViewerProps> = ({
  communeId,
  year,
  focusPoint,
  onHouseholdSelect,
}) => {
  // States UI: centre de carte, données chargées et statut de chargement.
  const [center, setCenter] = useState<LatLngExpression>([47.9, 1.9]);
  const [households, setHouseholds] = useState<RecensementDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger la commune et ses ménages
  useEffect(() => {
    // Fonction locale: charge la commune (bbox) puis les recensements filtrés.
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Récupérer les coordonnées de la commune
        const communeRes = await fetch(`/api/communes/${communeId}`);
        if (!communeRes.ok) throw new Error("Commune non trouvée");
        const commune = await communeRes.json();

        // Estimer le centre depuis la bbox
        if (commune.bbox) {
          const lat = (commune.bbox.minLat + commune.bbox.maxLat) / 2;
          const lon = (commune.bbox.minLon + commune.bbox.maxLon) / 2;
          setCenter([lat, lon]);
        }

        // Récupérer les ménages pour l'année
        const censusRes = await fetch(
          `/api/census?communeId=${communeId}&year=${year}&limit=500`,
        );
        if (!censusRes.ok)
          throw new Error("Erreur lors du chargement des ménages");
        const censusData = await censusRes.json();

        // Garder uniquement les entrées avec coordonnées
        const withCoords = censusData.data.filter(
          (p: RecensementDto) => p.coordinates?.lat && p.coordinates?.lon,
        );
        setHouseholds(withCoords);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [communeId, year]);

  // Déduplication: un seul marqueur par householdId.
  const uniqueHouseholds = Array.from(
    new Map(households.map((h) => [h.householdId, h])).values(),
  );

  const dynamicCenter: LatLngExpression = focusPoint
    ? [focusPoint.lat, focusPoint.lon]
    : center;

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {loading && (
        <div style={{ padding: "10px", background: "#f0f0f0" }}>
          Chargement...
        </div>
      )}
      {error && (
        <div
          style={{ padding: "10px", background: "#ffcccc", color: "#cc0000" }}
        >
          Erreur : {error}
        </div>
      )}

      <MapContainer
        center={dynamicCenter}
        zoom={13}
        style={{ width: "100%", height: "100%", minHeight: "500px" }}
      >
        <RecenterMap center={dynamicCenter} />

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {uniqueHouseholds.map((household) => {
          if (!household.coordinates) return null;

          const position: LatLngExpression = [
            household.coordinates.lat,
            household.coordinates.lon,
          ];

          return (
            <Marker
              key={household.householdId}
              position={position}
              eventHandlers={{
                click: () => {
                  if (household.householdId) {
                    onHouseholdSelect?.(household.householdId);
                  }
                },
              }}
            >
              <Popup>
                <div style={{ maxWidth: "250px" }}>
                  <strong>
                    {household.givenName} {household.familyName}
                  </strong>
                  <br />
                  {household.profession
                    ? `Profession : ${household.profession}`
                    : "Profession inconnue"}
                  <br />
                  Adresse : {household.street} {household.houseNumber}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
