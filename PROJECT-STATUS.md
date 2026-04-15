# CensusMaps — État du Projet (Sprint US-01 à US-03) ✅

## 📊 Résumé Exécutif

Le projet **CensusMaps** a atteint un jalons majeur avec l'implémentation complète de trois user stories clés:
- ✅ **US-01** : API REST NestJS avec endpoints de base (communes, recensements)
- ✅ **US-02** : Couche base de données PostgreSQL/PostGIS avec migrations
- ✅ **US-03** : Frontend React interactif avec carte Leaflet

**Statut** : 🟢 **DÉVELOPPEMENT EN COURS** | Branche: `feature/US-03-map-viewer`

---

## 📁 Structure du Projet

```
/Census
├── /apps
│   ├── /api                    # Backend NestJS (typescript)
│   │   ├── src/
│   │   │   ├── communes/       # Module communes (entités + endpoints)
│   │   │   ├── census/         # Module recensements (logique métier)
│   │   │   ├── rues/           # Module rues (géocodage)
│   │   │   ├── geocode/        # Module adresses (cache géocodage)
│   │   │   ├── main.ts         # Bootstrap NestJS
│   │   │   └── app.module.ts   # Configuration modules
│   │   ├── dist/               # Build compilé
│   │   ├── tsconfig.json       # Config TypeScript strict
│   │   ├── nest-cli.json       # Config NestJS
│   │   └── package.json        # Dépendances
│   ├── /web                    # Frontend React (typescript + vite)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── MapViewer.tsx      # Affichage carte
│   │   │   │   ├── YearSlider.tsx     # Sélecteur année
│   │   │   │   ├── HouseholdPopup.tsx # Détails ménage
│   │   │   │   └── index.ts           # Export composants
│   │   │   ├── App.tsx         # Composant principal
│   │   │   ├── main.tsx        # Point d'entrée React
│   │   │   └── index.css       # Styles globaux
│   │   ├── dist/               # Build production Vite
│   │   ├── index.html          # Template HTML
│   │   ├── vite.config.ts      # Config Vite + proxy API
│   │   ├── tsconfig.json       # Config TypeScript React
│   │   └── package.json        # Dépendances
│   └── /mobile                 # (Placeholder pour React Native)
├── /packages
│   ├── /shared                 # Interfaces TypeScript partagées
│   │   ├── src/
│   │   │   ├── commune.interface.ts      # Communes (Coordinates, BBox)
│   │   │   ├── recensement.interface.ts  # Recensements (RecensementDto, HouseholdDto)
│   │   │   ├── rue.interface.ts          # Rues
│   │   │   ├── geocoded-address.interface.ts # Adresses géocodées
│   │   │   ├── pagination.interface.ts   # Pagination générique
│   │   │   └── index.ts                  # Export central
│   │   ├── dist/               # Compilé (.d.ts + .js)
│   │   ├── tsconfig.json       # Config TypeScript
│   │   └── package.json        # Dépendances
│   └── /db-migrations          # TypeORM migrations
│       ├── src/
│       │   ├── migrations/
│       │   │   ├── 1744905600000-EnablePostGIS.ts      # CREATE EXTENSION postgis
│       │   │   ├── 1744905601000-CreateCensusTables.ts # CREATE TABLE x4
│       │   │   └── 1744905602000-CreateIndexes.ts      # CREATE INDEX x9
│       │   ├── entities/       # (TypeORM entities - voir /apps/api)
│       │   ├── data-source.ts  # DataSource TypeORM config
│       │   └── ...
│       ├── dist/               # Compilé
│       ├── tsconfig.json       # Config TypeScript
│       └── package.json        # Dépendances
├── /docker                     # Support Docker
│   └── init-db.sql             # Initialisation BD
├── docker-compose.yml          # Stack PostgreSQL 16 + PostGIS 3.4
├── package.json                # Root monorepo
├── .gitignore                  # Exclusions git
├── SETUP.md                    # Guide déploiement complet
├── BACKLOG.md                  # 10 user stories priorités
└── docs/
    ├── US-01-COMPLETION.md     # Rapport US-01
    ├── US-02-COMPLETION.md     # Rapport US-02
    └── US-03-COMPLETION.md     # Rapport US-03
```

---

## 🏗️ Architecture Générale

```
                          ┌─────────────────────────┐
                          │   Client Web (React)    │
                          │  - MapViewer            │
                          │  - YearSlider           │
                          │  - HouseholdPopup       │
                          └────────────┬────────────┘
                                       │
                          HTTP/REST (fetch)
                                       │
                    ┌──────────────────▼──────────────────┐
                    │    NestJS Backend API               │
                    │  - Port 3000                        │
                    │  - 8 endpoints exposés              │
                    │  - CORS enabled                     │
                    │  - ValidationPipe + DTOs            │
                    │  - Swagger /docs                    │
                    └──────────────────┬──────────────────┘
                                       │
                    ┌──────────────────▼──────────────────┐
                    │  TypeORM Services                   │
                    │  - Communes Service                 │
                    │  - Census Service (async + ST_DWithin)
                    │  - Repository pattern               │
                    └──────────────────┬──────────────────┘
                                       │
                    ┌──────────────────▼──────────────────┐
                    │  PostgreSQL 16 + PostGIS 3.4        │
                    │  - 4 tables (communes, rues,        │
                    │    recensement, geocoded_addresses) │
                    │  - 9 indexes (B-tree + GiST spatial)│
                    │  - WGS84 (EPSG:4326)                │
                    └─────────────────────────────────────┘
```

---

## 🗄️ Modèle de Données (PostgreSQL)

### Communes
```sql
CREATE TABLE communes (
  id SERIAL PRIMARY KEY,
  code_insee VARCHAR(10) UNIQUE NOT NULL,
  nom VARCHAR(255) NOT NULL,
  geom GEOMETRY(MULTIPOLYGON, 4326)
);
CREATE INDEX idx_communes_code_insee ON communes(code_insee);
```

### Rues
```sql
CREATE TABLE rues (
  id SERIAL PRIMARY KEY,
  commune_id INTEGER REFERENCES communes(id),
  nom VARCHAR(255),
  geom GEOMETRY(LINESTRING, 4326)
);
```

### Recensements (table principale)
```sql
CREATE TABLE recensement (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  commune_id INTEGER REFERENCES communes(id),
  household_id VARCHAR(64),
  person_ref VARCHAR(64),
  family_name VARCHAR(255),
  given_name VARCHAR(255),
  age INTEGER,
  profession VARCHAR(255),
  street VARCHAR(255),
  house_number VARCHAR(20),
  is_head_of_household BOOLEAN DEFAULT false,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  source VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes incluent:
-- idx_recensement_year_commune (B-tree)
-- idx_recensement_person_ref (B-tree)
-- idx_recensement_household_id (B-tree)
-- idx_recensement_geog (GiST spatial sur ST_MakePoint(lon, lat))
```

### Adresses Géocodées (cache)
```sql
CREATE TABLE geocoded_addresses (
  id SERIAL PRIMARY KEY,
  commune_id INTEGER REFERENCES communes(id),
  street VARCHAR(255),
  house_number_min INTEGER,
  house_number_max INTEGER,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  source VARCHAR(100)
);
```

---

## 🌐 API REST (8 Endpoints)

### Communes
```
GET  /api/communes              → PaginatedCommunesDto
GET  /api/communes/:id          → CommuneDetailDto (avec bbox)
```

### Recensements
```
GET  /api/census                → PaginatedRecensementsDto
GET  /api/census/years          → { years: number[] }
GET  /api/census/person/:ref    → MobilityDto (trajectoire)
GET  /api/census/household/:id  → HouseholdDto (détails ménage)
GET  /api/census/neighbors      → PaginatedNeighborsDto (ST_DWithin)
POST /api/geocode               → { lat, lon } (adresse → coords)
```

---

## 📦 Dépendances Clés

### Backend
| Paquet | Version | Usage |
|--------|---------|-------|
| `@nestjs/core` | ^10.3.9 | Framework IoC/DI |
| `typeorm` | ^0.3.20 | ORM + migrations |
| `pg` | ^8.11.5 | Driver PostgreSQL |
| `class-validator` | ^0.14.1 | Validation DTOs |
| `@nestjs/swagger` | ^7.3.1 | Docs API |

### Frontend
| Paquet | Version | Usage |
|--------|---------|-------|
| `react` | ^18.3.1 | UI library |
| `react-leaflet` | ^4.2.1 | Intégration Leaflet |
| `leaflet` | ^1.9.4 | Cartes interactives |
| `vite` | ^5.2.11 | Build + dev server |
| `typescript` | ^5.4.5 | Langage + typage |

---

## ✅ Tests de Build

### Backend API
```bash
$ npm run build -w apps/api
> nest build
# ✓ Compilation réussie (sans tests .spec.ts)
```

### Frontend Web
```bash
$ npm run build -w apps/web
> tsc --noEmit && vite build
✓ 78 modules transformed.
dist/index.html                   0.48 kB │ gzip:  0.33 kB
dist/assets/index-CK7f49hm.css   16.28 kB │ gzip:  6.70 kB
dist/assets/index-BjvH6PXh.js   304.59 kB │ gzip: 93.27 kB
✓ built in 706ms
```

### Migrations DB
```bash
$ npm run migration:run -w packages/db-migrations
No migrations are pending
✓ 3 migrations previously executed
```

---

## 🚀 Comment Démarrer (Mode Développement)

### 1. Démarrer PostgreSQL
```bash
cd /Users/cedrickmarie/Census
docker compose up -d db
# Attendre healthcheck: "Up X seconds (healthy)"
```

### 2. Démarrer le Backend
```bash
cd /Users/cedrickmarie/Census/apps/api
npm run start:dev
# Écoute http://localhost:3000
# Swagger: http://localhost:3000/api/docs
```

### 3. Démarrer le Frontend
```bash
cd /Users/cedrickmarie/Census/apps/web
npm run dev
# Ouvre http://localhost:5173
# Proxy API vers http://localhost:3000
```

---

## 📊 Compilation Vérifiée ✅

| Composant | Statut | Détails |
|-----------|--------|---------|
| Backend API | ✅ | NestJS + TypeORM compilé, migrations exécutées |
| Frontend Web | ✅ | React + Vite produit build de 304KB (~93KB gzipped) |
| Shared Types | ✅ | 5 fichiers d'interfaces compilés en dist/ |
| Migrations DB | ✅ | 3/3 migrations exécutées (PostGIS + tables + indexes) |
| Docker DB | ✅ | PostgreSQL 16 + PostGIS 3.4 en santé |

---

## 🎯 Détails des User Stories Complétées

### ✅ US-01 : API REST Bootstrap
**Objectif** : API NestJS fonctionnelle avec endpoints de base
**Livrable** :
- 2 modules (Communes, Census)
- 8 endpoints avec validation
- DTOs stricts avec Swagger
- Mocked data temporaire
- Tests unitaires (TODO)

### ✅ US-02 : Couche Base de Données
**Objectif** : PostgreSQL/PostGIS schema + migrations + services réels
**Livrable** :
- 4 tables + 9 indexes + FK constraints
- 3 migrations TypeORM (PostGIS, CREATE TABLE, CREATE INDEX)
- Services TypeORM avec ST_DWithin
- Shared interfaces (5 fichiers)
- Healthcheck Docker

### ✅ US-03 : Frontend React Interactif
**Objectif** : Carte Leaflet interactive avec composants React
**Livrable** :
- 3 composants (MapViewer, YearSlider, HouseholdPopup)
- Fetch API natif + gestion erreurs/loading
- Vite build ~300KB
- Configuration proxy API
- Full TypeScript + shared types

---

## 📋 Prochaines Étapes (Backlog)

| US | Titre | Priorité | Pré-requis |
|----|-------|----------|-----------|
| US-04 | Recherche prosopographique | P1 | US-01, US-03 |
| US-05 | Trajectoire multi-années | P1 | US-02 |
| US-06 | Voisinage spatial (ST_DWithin) | P1 | US-02 |
| US-07 | Authentification + rôles | P2 | US-01 |
| US-08 | Import données BAN/Socface | P2 | US-02 |
| US-09 | App mobile React Native | P2 | US-03 |
| US-10 | Cache Redis + optimisations | P3 | Tous |

---

## 🔐 Conventions de Code (Appliquées)

✅ **TypeScript strict** : `noImplicitAny: true, strictNullChecks: true`
✅ **Naming** : kebab-case fichiers (`census.service.ts`), PascalCase classes
✅ **Architecture** : Controller → Service → Repository pattern
✅ **DTOs** : Validation via `class-validator` + `@ApiProperty` Swagger
✅ **Async/Await** : Promises explicites, pas de callbacks
✅ **Coordonnées** : WGS84 (EPSG:4326) systématiquement
✅ **Git** : Branches feature par US, commits descriptifs

---

## 📞 Support & Documentation

- **Guide Déploiement** : [SETUP.md](../SETUP.md)
- **Backlog Complet** : [BACKLOG.md](../BACKLOG.md)
- **Docs US-01** : [docs/US-01-COMPLETION.md](./US-01-COMPLETION.md)
- **Docs US-02** : [docs/US-02-COMPLETION.md](./US-02-COMPLETION.md)
- **Docs US-03** : [docs/US-03-COMPLETION.md](./US-03-COMPLETION.md)

---

## 🎉 Conclusion

Le projet **CensusMaps** dispose d'une **base solide et fonctionnelle** :
- ✅ Infrastructure cloud-ready (Docker)
- ✅ API REST scalable (NestJS + TypeORM)
- ✅ Schéma BD optimisé (PostGIS + 9 indexes)
- ✅ Frontend réactif (React + Leaflet + Vite)
- ✅ Type-safe partout (TypeScript strict)

**Prêt pour** : US-04 (Recherche) et US-05 (Trajectoire)

**Date** : 2024-04-15
**Branche** : `feature/US-03-map-viewer` (→ prêt merge)
