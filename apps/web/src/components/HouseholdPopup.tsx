import { useEffect, useState } from "react";
import type { HouseholdDto, HouseholdMemberDto } from "@censusmaps/shared";

/**
 * Ce composant affiche une modale de détail d'un ménage.
 * Il charge les membres du ménage sélectionné depuis l'API.
 */

interface HouseholdPopupProps {
  householdId: string | null;
  onClose: () => void;
}

export const HouseholdPopup: React.FC<HouseholdPopupProps> = ({
  householdId,
  onClose,
}) => {
  // States UI: détail du ménage + états réseau.
  const [household, setHousehold] = useState<HouseholdDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!householdId) {
      setHousehold(null);
      return;
    }

    // Fonction locale: récupère le ménage ciblé quand l'id change.
    const fetchHousehold = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/census/household/${householdId}`);
        if (!res.ok) throw new Error("Ménage non trouvé");
        const data = await res.json();
        setHousehold(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchHousehold();
  }, [householdId]);

  if (!householdId) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "white",
        border: "1px solid #ccc",
        borderRadius: "8px",
        padding: "20px",
        maxWidth: "500px",
        maxHeight: "600px",
        overflow: "auto",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
        }}
      >
        <h2>Détails du ménage</h2>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            fontSize: "20px",
            cursor: "pointer",
            color: "#666",
          }}
        >
          ✕
        </button>
      </div>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: "red" }}>Erreur : {error}</p>}

      {household && (
        <div>
          <div
            style={{
              marginBottom: "15px",
              paddingBottom: "15px",
              borderBottom: "1px solid #eee",
            }}
          >
            <h3 style={{ marginTop: 0 }}>Adresse</h3>
            <p>
              {household.street || "Rue inconnue"}
              <br />
              {household.commune}
            </p>
          </div>

          <h3>Membres du ménage ({household.members?.length || 0})</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th
                  style={{
                    padding: "8px",
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Nom
                </th>
                <th
                  style={{
                    padding: "8px",
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Prénom
                </th>
                <th
                  style={{
                    padding: "8px",
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Âge
                </th>
                <th
                  style={{
                    padding: "8px",
                    textAlign: "left",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Profession
                </th>
              </tr>
            </thead>
            <tbody>
              {household.members?.map(
                (member: HouseholdMemberDto, idx: number) => (
                  <tr
                    key={idx}
                    style={{
                      background: member.isHeadOfHousehold
                        ? "#fffbcc"
                        : "white",
                    }}
                  >
                    <td
                      style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                    >
                      <strong>{member.familyName}</strong>
                      {member.isHeadOfHousehold && " (chef)"}
                    </td>
                    <td
                      style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                    >
                      {member.givenName}
                    </td>
                    <td
                      style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                    >
                      {member.age || "–"}
                    </td>
                    <td
                      style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                    >
                      {member.profession || "–"}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: "20px" }}>
        <button
          onClick={onClose}
          style={{
            padding: "8px 16px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Fermer
        </button>
      </div>
    </div>
  );
};
