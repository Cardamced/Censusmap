# CensusMaps

> Cartographie interactive des recensements nominatifs français (1836–1936)

CensusMaps permet aux amateurs de généalogie et aux chercheurs en histoire de visualiser sur une carte les individus et ménages issus des recensements de population français. Parcourez un quartier à une année donnée, suivez la trajectoire géographique d'une famille sur plusieurs décennies, ou effectuez une recherche prosopographique par nom, rue ou commune.

---

## Stack technique

| Couche           | Technologie                          |
|------------------|--------------------------------------|
| Backend API      | NestJS · TypeORM · PostgreSQL/PostGIS |
| Frontend web     | React · React-Leaflet                |
| Frontend mobile  | React Native                         |
| Langage          | TypeScript strict (partout)          |
| Monorepo         | npm workspaces                       |

---

## Structure du monorepo

```
/
├── apps/
│   ├── api/        → NestJS backend (REST API)
│   ├── web/        → React frontend (carte interactive)
│   └── mobile/     → React Native app
├── packages/
│   └── shared/     → Types TypeScript partagés (DTOs, interfaces)
├── scripts/        → ETL imports de recensements
└── package.json    → Racine workspaces npm
```

---

## Prérequis

- Node.js ≥ 20
- npm ≥ 10
- PostgreSQL ≥ 15 avec l'extension **PostGIS**
- (Optionnel) Docker & Docker Compose

---

## Comment lancer

### Commande unique (Docker + API + Front)

```bash
npm run start
```

### Commande unique avec attente DB healthy

```bash
npm run start:full
```

Cette variante attend que la base soit prête avant de lancer l'API et le frontend.

Cette commande:
- démarre PostgreSQL/PostGIS via Docker (`docker compose up -d db`)
- lance l'API NestJS en mode développement
- lance le frontend Vite en mode développement

### Lancement séparé (si besoin)

```bash
npm run docker:up
npm run api
npm run web
```

---

## Démarrage rapide

### 1. Cloner et installer les dépendances

```bash
git clone https://github.com/<org>/censusmaps.git
cd censusmaps
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp apps/api/.env.example apps/api/.env
# Éditer apps/api/.env avec vos paramètres PostgreSQL
```

### 3. Lancer le backend (API NestJS)

```bash
npm run api
# → http://localhost:3000/api
```

### 4. Lancer le frontend web

```bash
npm run web
# → http://localhost:5173
```

### 5. Lancer l'application mobile

```bash
npm run mobile
# Ouvrir avec Expo Go sur iOS/Android
```

---

## Endpoints API principaux

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/communes` | Liste des communes disponibles |
| `GET` | `/api/communes/:id` | Métadonnées + bbox d'une commune |
| `GET` | `/api/census/years?communeId=` | Années disponibles |
| `GET` | `/api/census?communeId=&year=` | Personnes/ménages (paginé) |
| `GET` | `/api/census/person/:personRef` | Toutes les entrées d'un individu |
| `GET` | `/api/census/person/:personRef/mobility` | Trajectoire géographique |
| `GET` | `/api/census/household/:householdId` | Membres d'un ménage |
| `GET` | `/api/census/neighbors?lat=&lon=&radius=500&year=` | Voisins (PostGIS) |
| `POST` | `/api/geocode` | Géocodage d'une adresse |

Tous les endpoints liste supportent `?page=1&limit=100`.

---

## Sources de données

- **Socface / FranceArchives** — recensements nominatifs open access
- **API Adresse BAN** — géocodage `https://api-adresse.data.gouv.fr/search/`
- **Géoportail IGN** — fonds de carte historiques (WMTS)
- **Archives départementales** — données complémentaires

---

## Conventions de code

- TypeScript strict — aucun `any`
- DTOs validés avec `class-validator` (NestJS)
- Fichiers en `kebab-case`
- Architecture : `Controller → Service → Repository`
- Coordonnées en WGS84 (EPSG:4326)
- Requêtes spatiales via PostGIS (`ST_DWithin`, `ST_AsGeoJSON`)

---

## Licence

À définir — données nominatives soumises aux bonnes pratiques RGPD.
