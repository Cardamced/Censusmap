import { useEffect, useState } from "react";

/**
 * Ce composant gère la sélection d'année de recensement.
 * Il charge les années disponibles pour une commune puis notifie le parent.
 */

interface YearSliderProps {
  communeId: number;
  value: number;
  onChange: (year: number) => void;
}

export const YearSlider: React.FC<YearSliderProps> = ({
  communeId,
  value,
  onChange,
}) => {
  // States UI: liste d'années + états réseau.
  const [years, setYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fonction locale: récupère les années actives de la commune.
    const fetchYears = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/census/years?communeId=${communeId}`);
        if (!res.ok) throw new Error("Erreur lors du chargement des années");
        const data = await res.json();
        setYears(data.years?.sort((a: number, b: number) => a - b) || []);

        // Si l'année actuelle n'est pas disponible, choisir la première
        if (data.years && !data.years.includes(value)) {
          onChange(data.years[0]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchYears();
  }, [communeId]);

  if (loading) return <div>Chargement des années...</div>;
  if (error) return <div style={{ color: "red" }}>Erreur : {error}</div>;
  if (years.length === 0) return <div>Aucune année disponible</div>;

  return (
    <div
      style={{
        padding: "15px",
        background: "#f9f9f9",
        borderRadius: "4px",
        marginBottom: "15px",
      }}
    >
      <label
        style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}
      >
        Année du recensement : <strong>{value}</strong>
      </label>
      <input
        type="range"
        min={Math.min(...years)}
        max={Math.max(...years)}
        step={1}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        style={{ width: "100%" }}
      />
      <div
        style={{
          marginTop: "10px",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.9em",
          color: "#666",
        }}
      >
        <span>{Math.min(...years)}</span>
        <span>{Math.max(...years)}</span>
      </div>
    </div>
  );
};
