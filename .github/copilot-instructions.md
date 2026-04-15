# Projet : CensusMaps — Cartographie des recensements historiques (1836–1936)

## Contexte produit
Application web + mobile permettant aux amateurs de généalogie et aux professionnels de la recherche historiquede :
- Visualiser sur une carte (Leaflet) les individus et ménages issus des recensements français entre 1836 et 1936
- Parcourir un quartier ou une rue à une année donnée (voisinage, professions, compositions de ménages)
- Suivre la trajectoire géographique d'un individu ou d'une famille sur plusieurs recensements successifs
- Effectuer une recherche prosopographique : retrouver tous les individus d'un nom, d'une rue, d'une commune

Ce produit est complémentaire à Geneanet / Filae / Heredis. Il comble un vide : aucune plateforme ne cartographie aujourd'hui les données nominatives de recensement dans un espace interactif.

## Stack technique
- **Backend** : NestJS (préféré) ou Express — REST API JSON
- **ORM** : TypeORM
- **Base de données** : PostgreSQL (avec PostGIS pour les requêtes spatiales)
- **Frontend web** : React + React-Leaflet (cartes interactives)
- **Frontend mobile** : React Native (appels aux mêmes endpoints API)
- **Langage** : TypeScript partout (strict mode)

## Architecture générale
```
/apps
  /api          → NestJS backend
  /web          → React frontend
  /mobile       → React Native app
/packages
  /shared       → types TypeScript partagés (DTOs, interfaces)
  /db-migrations→ migrations TypeORM
```

## Modèle de données principal (PostgreSQL)

```sql
-- Communes
CREATE TABLE communes (
  id SERIAL PRIMARY KEY,
  code_insee VARCHAR(10) UNIQUE NOT NULL,
  nom VARCHAR(255) NOT NULL,
  geom GEOMETRY(MULTIPOLYGON, 4326)
);

-- Rues (optionnel pour v1, utile pour géocodage)
CREATE TABLE rues (
  id SERIAL PRIMARY KEY,
  commune_id INTEGER REFERENCES communes(id),
  nom VARCHAR(255),
  geom GEOMETRY(LINESTRING, 4326)
);

-- Recensements individuels
CREATE TABLE recensement (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  commune_id INTEGER REFERENCES communes(id),
  household_id VARCHAR(64),         -- identifiant ménage (year-commune-n)
  person_ref VARCHAR(64),           -- identifiant stable inter-années pour un individu
  family_name VARCHAR(255),
  given_name VARCHAR(255),
  age INTEGER,
  profession VARCHAR(255),
  street VARCHAR(255),
  house_number VARCHAR(20),
  is_head_of_household BOOLEAN DEFAULT false,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  source VARCHAR(255),              -- ex: "FranceArchives", "AD45"
  created_at TIMESTAMP DEFAULT NOW()
);

-- Cache de géocodage
CREATE TABLE geocoded_addresses (
  id SERIAL PRIMARY KEY,
  commune_id INTEGER REFERENCES communes(id),
  street VARCHAR(255),
  house_number_min INTEGER,
  house_number_max INTEGER,
  lat DOUBLE PRECISION,
  lon DOUBLE PRECISION,
  source VARCHAR(100)               -- ex: "ban", "manuel"
);
```

## Endpoints API REST à implémenter

```
GET  /api/communes                              → liste des communes disponibles
GET  /api/communes/:id                          → métadonnées + bbox
GET  /api/census/years?communeId=:id            → années disponibles pour une commune
GET  /api/census?communeId=:id&year=:y          → personnes/ménages avec lat/lon
GET  /api/census?communeId=:id&year=:y&street=:s → filtre par rue
GET  /api/census/person/:personRef              → toutes les entrées pour un individu
GET  /api/census/person/:personRef/mobility     → [{year, lat, lon, street, commune}]
GET  /api/census/household/:householdId         → tous les membres d'un ménage
GET  /api/census/neighbors?lat=:y&lon=:x&radius=500&year=:y → ménages dans un rayon (PostGIS)
POST /api/geocode                               → { commune_id, street, house_number } → { lat, lon }
```

## Conventions de code

- Toujours typer les réponses API avec des DTOs TypeScript (class-validator sur NestJS)
- Nommer les fichiers en kebab-case : `census.service.ts`, `census.controller.ts`
- Séparer les concerns : Controller → Service → Repository
- Toutes les requêtes SQL géospatiales passent par PostGIS (ST_DWithin, ST_AsGeoJSON, etc.)
- Utiliser des transactions TypeORM pour les imports en masse
- Les coordonnées sont toujours stockées en WGS84 (EPSG:4326)
- Les imports de recensements passent par un script ETL séparé (`/scripts/import-census.ts`)

## Composants React prioritaires

```
           → carte Leaflet centrée, marqueurs de ménages
                       → recherche par nom/prénom, suggestions
         → détail ménage au clic sur marqueur
           → ligne de trajectoire multi-années sur la carte
   → liste des voisins dans un rayon donné
      → sélecteur d'année de recensement
```

## Règles pour Copilot

1. Toujours proposer le typage TypeScript complet, ne jamais utiliser `any`
2. Pour les requêtes géospatiales, utiliser PostGIS via TypeORM raw queries ou QueryBuilder
3. Ne pas exposer les champs `lat`/`lon` bruts dans les DTOs publics — encapsuler dans un objet `{ lat, lon }` ou GeoJSON `{ type: "Point", coordinates: [lon, lat] }`
4. Les données de recensement sont sensibles (données nominatives historiques) : respecter les bonnes pratiques RGPD même si les données ont plus de 100 ans
5. Pour React-Leaflet, toujours utiliser ``, ``, ``, `` depuis `react-leaflet`
6. Les tuiles de carte par défaut : OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`)
7. Préférer des tuiles historiques quand disponibles (ex: Géoportail IGN pour fonds de carte anciens)
8. Toujours paginer les résultats de recensement (`?page=1&limit=100`)
9. Le champ `person_ref` est l'identifiant métier stable pour relier un individu à travers plusieurs années

## Sources de données à intégrer

- **FranceArchives / Socface** : base nominative open access (1836–1936), CSV ou API
- **API Adresse (BAN)** : géocodage des rues via `https://api-adresse.data.gouv.fr/search/`
- **Géoportail IGN** : fonds de carte historiques (WMTS)
- **Archives départementales** : données spécifiques par département (formats variables)

## Scénarios utilisateur à couvrir en priorité

1. "Je cherche Jean Dupont à Orléans en 1896 → je le vois sur la carte avec ses voisins"
2. "Je sélectionne la Rue de Bourgogne en 1911 → je vois tous les ménages de la rue"
3. "Je suis l'itinéraire de la famille Martin de 1872 à 1936 → tracé sur la carte"
4. "Je clique sur un ménage → je vois sa composition complète (chef, conjoint, enfants, domestiques)"
