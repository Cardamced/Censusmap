# US-03 : Frontend React avec React-Leaflet ✅ COMPLÉTÉE

## Résumé

Implémentation complète du frontend React pour CensusMaps avec une interface cartographique interactive basée sur Leaflet.

---

## Fichiers Créés/Modifiés

### 1. **Configuration du projet Web** (`/apps/web`)

#### `package.json`
- Dependencies: React 18, React-Leaflet 4.2.1, Leaflet 1.9.4, TypeScript
- Scripts: `dev`, `build`, `preview`, `typecheck`
- Import du package partagé `@censusmaps/shared`

#### `tsconfig.json` & `tsconfig.node.json`
- Configuration TypeScript strict pour React
- Support JSX avec `react-jsx` nouveau moteur
- Exclusion des node_modules et dist

#### `vite.config.ts`
- Build tool Vite configuré
- Plugin React
- Proxy `/api` vers `http://localhost:3000` (backend NestJS)
- Dev server sur port 5173

#### `index.html`
- Point d'entrée HTML
- Div root pour React
- Lien vers main.tsx

---

### 2. **Composants React** (`/apps/web/src/components`)

#### **MapViewer.tsx**
- **Responsabilité** : Affichage interactif de la carte Leaflet avec les ménages
- **Fonctionnalités** :
  - Fetch `/api/communes/:id` pour récupérer les coordonnées + bbox
  - Fetch `/api/census?communeId=X&year=Y&limit=500` pour les ménages
  - Affichage des marqueurs (déduplication par `householdId`)
  - Popups au clic avec nom, prénom, profession, adresse
  - Gestion d'états : `loading`, `error`, `households`
- **Types** : `RecensementDto` depuis shared
- **Feuille de style** : Import `leaflet/dist/leaflet.css`

#### **YearSlider.tsx**
- **Responsabilité** : Sélecteur d'année sous forme de curseur range
- **Fonctionnalités** :
  - Fetch `/api/census/years?communeId=X` au montage
  - Affichage année courante
  - Tri des années en ordre croissant
  - Callback `onChange` pour propager la sélection
  - Gestion d'états : `years`, `loading`, `error`

#### **HouseholdPopup.tsx**
- **Responsabilité** : Modal affichant les détails complets d'un ménage
- **Fonctionnalités** :
  - Fetch `/api/census/household/:householdId` lors du montage
  - Tableau HTML affichant tous les membres
  - Distinction visuelle du chef de ménage (fond jaune)
  - Affichage nom, prénom, âge, profession
  - Adresse + commune du ménage
  - Bouton Fermer
  - Gestion d'états : `household`, `loading`, `error`

#### **index.ts**
- Export central des trois composants

---

### 3. **Page Principale** (`App.tsx`)
- **Structure** :
  ```
  Header (titre + description)
    ↓
  Control Panel (YearSlider)
    ↓
  Main (MapViewer + HouseholdPopup overlay)
    ↓
  Footer (copyright + licence)
  ```
- **État** :
  - `communeId` : 45234 (Orléans, par défaut)
  - `year` : année de recensement sélectionnée
  - `selectedHouseholdId` : ménage actuellement visible
- **Callback** : Passage d'année au YearSlider, sélection de ménage au HouseholdPopup

---

### 4. **Fichiers de Support**

#### `main.tsx`
- Point d'entrée React
- Montage dans `<div id="root">`
- Mode strict activé

#### `index.css`
- Styles globaux
- Reset CSS
- Configuration fonts

#### `.gitignore`
- Exclusion des build outputs (dist, node_modules)
- Fichiers IDE (.vscode, .idea, .DS_Store)

#### `README.md`
- Documentation complète du projet web
- Guide d'installation et développement
- Description des composants et endpoints API utilisés
- Notes de performance

---

## Modifications du Backend (pour compatibilité frontend)

### `packages/shared/src/recensement.interface.ts`
- **Ajout** : Champ `commune: string` à `HouseholdDto`
- Permet au frontend d'afficher le nom de la commune dans la popup

### `apps/api/src/census/census.dto.ts`
- **Modification** : `HouseholdResponseDto` inclut maintenant `commune: string`

### `apps/api/src/census/census.service.ts`
- **Modification** : `findHousehold()` charge la relation `commune`
- Retourne le nom de la commune dans la réponse
- **Correction de type** : Valeurs par défaut pour `street`, `headFamilyName`, `headGivenName` dans `findNeighbors()`

### `apps/api/tsconfig.json`
- **Ajout** : `"strictPropertyInitialization": false` pour les DTOs NestJS

### `apps/api/tsconfig.build.json`
- **Ajout** : `**/*.spec.ts` à `exclude` pour ne pas compiler les tests

### `apps/api/package.json`
- **Ajout** : Dépendance `@censusmaps/shared` v*

---

## Flux de Données (Dataflow)

```
┌─────────────────────────────────────┐
│         App.tsx (État)              │
│  - communeId (45234)                │
│  - year                             │
│  - selectedHouseholdId              │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│      YearSlider (Fetch Years)       │
│  GET /api/census/years?communeId=X  │
│  → [1836, 1896, 1911, 1936, ...]    │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│    MapViewer (Fetch & Display)      │
│  1. GET /api/communes/:id           │
│     → { bbox, nom, ... }            │
│  2. GET /api/census?communeId=X     │
│     &year=Y&limit=500               │
│     → [RecensementDto[], ...]       │
│  3. Affichage marqueurs + popups    │
└─────────────────────────────────────┘
        ↓ (Au clic sur marqueur)
┌─────────────────────────────────────┐
│   HouseholdPopup (Fetch Details)    │
│  GET /api/census/household/:id      │
│  → HouseholdDto {                   │
│    members: [                       │
│      {name, givenName, age, ...}    │
│    ],                               │
│    commune, street, coordinates     │
│  }                                  │
└─────────────────────────────────────┘
```

---

## Endpoints API Utilisés

| Endpoint | Méthode | Composant | Usage |
|----------|---------|-----------|-------|
| `/api/communes/:id` | GET | MapViewer | Récupère bbox pour centrer carte |
| `/api/census/years?communeId=X` | GET | YearSlider | Liste années disponibles |
| `/api/census?communeId=X&year=Y` | GET | MapViewer | Récupère ménages (avec pagination) |
| `/api/census/household/:id` | GET | HouseholdPopup | Détails complets d'un ménage |

---

## État TypeScript ✅

Tous les composants sont **fully typed** avec interfaces depuis `@censusmaps/shared` :
- `RecensementDto` (entrée carte)
- `HouseholdDto` (détails ménage)
- `HouseholdMemberDto` (membre ménage)
- `Coordinates` (lat/lon)

---

## Gestion des États (States & Errors)

### MapViewer
```typescript
[households, setHouseholds] = useState<RecensementDto[]>([])
[loading, setLoading] = useState(false)
[error, setError] = useState<string | null>(null)
[center, setCenter] = useState<LatLngExpression>([47.9, 1.9])
```

### YearSlider
```typescript
[years, setYears] = useState<number[]>([])
[loading, setLoading] = useState(false)
[error, setError] = useState<string | null>(null)
```

### HouseholdPopup
```typescript
[household, setHousehold] = useState<HouseholdDto | null>(null)
[loading, setLoading] = useState(false)
[error, setError] = useState<string | null>(null)
```

---

## Résultat de la Compilation ✅

```bash
$ npm run build

> @censusmaps/web@0.1.0 build
> tsc --noEmit && vite build

vite v5.4.21 building for production...
✓ 78 modules transformed.
dist/index.html                   0.48 kB │ gzip:  0.33 kB
dist/assets/index-CK7f49hm.css   16.28 kB │ gzip:  6.70 kB
dist/assets/index-BjvH6PXh.js   304.59 kB │ gzip: 93.27 kB
✓ built in 706ms
```

---

## Comment Lancer (Dev Mode)

```bash
# Terminal 1 : Démarrer la base de données PostgreSQL
docker compose up -d db

# Terminal 2 : Démarrer le backend NestJS
cd /apps/api
npm run start:dev
# Écoute sur http://localhost:3000

# Terminal 3 : Démarrer le frontend Vite
cd /apps/web
npm run dev
# Ouvre http://localhost:5173
```

---

## Notes Importantes 📝

1. **Hardcoded communeId** : La démo utilise `communeId = 45234` (Orléans)
   - Pour implémenter une sélection dynamique, créer un `CommuneSelector` supplémentaire

2. **Limite d'affichage** : MapViewer limite à 500 ménages par requête
   - Pagination implémentée mais non visible en frontend
   - Pour plus de données, ajouter pagination UI

3. **Déduplication ménages** : Chaque ménage n'a qu'un marqueur (par `householdId`)
   - Évite les doublons au clic

4. **Styles inline** : Les composants utilisent CSS inline pour la simplicité
   - Pour production, utiliser CSS modules ou Tailwind

5. **OpenStreetMap par défaut** : Tuiles OSM gratuites
   - Pour fonds historiques, utiliser Géoportail IGN via WMTS

---

## Prochaines Étapes (US-04+)

1. **US-04** : Recherche prosopographique (par nom/rue)
2. **US-05** : Trajectoire individuelle multi-années
3. **US-06** : Voisinage spatial (ST_DWithin)
4. **US-07–US-10** : Mobile, authentification, import données

---

**Status** : ✅ **COMPLÉTÉE**
**Date** : 2024-04-15
**Commits** : À faire avec git
