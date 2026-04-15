import { useEffect, useMemo, useState } from "react";
import type {
  PaginatedPersonSearchDto,
  PersonSearchResultDto,
} from "@censusmaps/shared";

/**
 * Barre de recherche d'individus avec debounce.
 * Déclenche une recherche après 300ms à partir de 3 caractères.
 */

export interface PersonSearchSelection {
  householdId: string;
  lat: number;
  lon: number;
}

interface PersonSearchProps {
  communeId?: number;
  year?: number;
  onSelect: (selection: PersonSearchSelection) => void;
}

export const PersonSearch: React.FC<PersonSearchProps> = ({
  communeId,
  year,
  onSelect,
}) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PersonSearchResultDto[]>([]);

  // Badge "X recensements" calculé sur la liste visible.
  const recensementsByPerson = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of results) {
      const prev = counts.get(row.personRef) ?? 0;
      counts.set(row.personRef, prev + 1);
    }
    return counts;
  }, [results]);

  useEffect(() => {
    if (query.trim().length < 3) {
      setResults([]);
      setError(null);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: query.trim(),
          page: "1",
          limit: "20",
        });

        if (communeId) {
          params.set("communeId", String(communeId));
        }
        if (year) {
          params.set("year", String(year));
        }

        const res = await fetch(`/api/census/search?${params.toString()}`);
        if (!res.ok) {
          throw new Error("Erreur lors de la recherche");
        }

        const data: PaginatedPersonSearchDto = await res.json();
        setResults(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [query, communeId, year]);

  return (
    <div style={{ marginBottom: "15px" }}>
      <label
        htmlFor="person-search"
        style={{ display: "block", marginBottom: "6px", fontWeight: "bold" }}
      >
        Recherche individu (nom/prenom)
      </label>
      <input
        id="person-search"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Ex: dupont"
        style={{
          width: "100%",
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "6px",
        }}
      />

      {query.trim().length > 0 && query.trim().length < 3 && (
        <p style={{ marginTop: "8px", fontSize: "13px", color: "#666" }}>
          Saisir au moins 3 caracteres.
        </p>
      )}

      {loading && (
        <p style={{ marginTop: "8px", fontSize: "13px", color: "#666" }}>
          Recherche en cours...
        </p>
      )}

      {error && (
        <p style={{ marginTop: "8px", fontSize: "13px", color: "#c62828" }}>
          {error}
        </p>
      )}

      {results.length > 0 && (
        <ul
          style={{
            listStyle: "none",
            margin: "10px 0 0 0",
            padding: 0,
            border: "1px solid #ddd",
            borderRadius: "6px",
            background: "#fff",
            maxHeight: "280px",
            overflowY: "auto",
          }}
        >
          {results.map((item, index) => {
            const count = recensementsByPerson.get(item.personRef) ?? 1;
            const hasCoordinates = item.lat != null && item.lon != null;

            return (
              <li
                key={`${item.personRef}-${item.year}-${index}`}
                style={{
                  padding: "10px 12px",
                  borderBottom:
                    index === results.length - 1 ? "none" : "1px solid #eee",
                }}
              >
                <button
                  type="button"
                  disabled={!hasCoordinates || !item.householdId}
                  onClick={() => {
                    if (item.lat == null || item.lon == null || !item.householdId) {
                      return;
                    }
                    onSelect({
                      householdId: item.householdId,
                      lat: item.lat,
                      lon: item.lon,
                    });
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    cursor: hasCoordinates ? "pointer" : "not-allowed",
                    color: "#1b1b1b",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong>
                      {item.family_name} {item.given_name}
                    </strong>
                    {count > 1 && (
                      <span
                        style={{
                          fontSize: "11px",
                          background: "#e3f2fd",
                          color: "#0d47a1",
                          borderRadius: "999px",
                          padding: "2px 8px",
                        }}
                      >
                        {count} recensements
                      </span>
                    )}
                  </div>
                  <div style={{ marginTop: "4px", fontSize: "13px", color: "#555" }}>
                    {item.year} - {item.commune} - {item.street || "Rue inconnue"}
                  </div>
                  {!hasCoordinates && (
                    <div style={{ marginTop: "4px", fontSize: "12px", color: "#888" }}>
                      Coordonnees non disponibles
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
