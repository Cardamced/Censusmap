import { useState } from "react";
import {
  MapViewer,
  YearSlider,
  HouseholdPopup,
  PersonSearch,
} from "./components";
import type { PersonSearchSelection } from "./components/PersonSearch";

/**
 * Composant racine de l'application web.
 * Il orchestre la sélection d'année et l'affichage carte + panneau détail.
 */

function App() {
  // States applicatifs: contexte de consultation actif.
  const [communeId] = useState(45234); // Code INSEE exemple pour Orléans
  const [year, setYear] = useState(1911);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string | null>(
    null,
  );
  const [focusPoint, setFocusPoint] = useState<{ lat: number; lon: number } | null>(
    null,
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "#fff",
      }}
    >
      {/* En-tête */}
      <header
        style={{ background: "#003366", color: "white", padding: "15px 20px" }}
      >
        <h1 style={{ margin: "0 0 5px 0", fontSize: "24px" }}>CensusMaps</h1>
        <p style={{ margin: 0, fontSize: "14px", opacity: 0.9 }}>
          Cartographie des recensements historiques (1836–1936)
        </p>
      </header>

      {/* Panneau de contrôle */}
      <aside
        style={{
          background: "#f5f5f5",
          padding: "15px 20px",
          borderBottom: "1px solid #ddd",
        }}
      >
        <PersonSearch
          communeId={communeId}
          year={year}
          onSelect={(selection: PersonSearchSelection) => {
            setFocusPoint({ lat: selection.lat, lon: selection.lon });
            setSelectedHouseholdId(selection.householdId);
          }}
        />

        <YearSlider communeId={communeId} value={year} onChange={setYear} />

        <div style={{ fontSize: "14px", color: "#666" }}>
          <p style={{ margin: 0 }}>
            💡 Cliquez sur un marqueur sur la carte pour voir les détails du
            ménage.
          </p>
        </div>
      </aside>

      {/* Conteneur principal : carte + popup */}
      <main style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <MapViewer
          communeId={communeId}
          year={year}
          focusPoint={focusPoint}
          onHouseholdSelect={(householdId) => setSelectedHouseholdId(householdId)}
        />
        <HouseholdPopup
          householdId={selectedHouseholdId}
          onClose={() => setSelectedHouseholdId(null)}
        />
      </main>

      {/* Pied de page */}
      <footer
        style={{
          background: "#f0f0f0",
          padding: "10px 20px",
          fontSize: "12px",
          color: "#666",
          borderTop: "1px solid #ddd",
        }}
      >
        <p style={{ margin: 0 }}>
          © 2024 CensusMaps | Données : FranceArchives (1836–1936) | Licence :
          CC-BY
        </p>
      </footer>
    </div>
  );
}

export default App;
