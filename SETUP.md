# Guide de démarrage — CensusMaps

## 1. Démarrage de l'environnement PostgreSQL/PostGIS

### Avec Docker Compose (recommandé)

```bash
# Démarrer le conteneur PostgreSQL+PostGIS
docker compose up -d db

# Vérifier que le conteneur est healthy
docker compose ps db
# Status doit être: "Up X seconds (healthy)"

# Attendre 10-15 secondes pour que PostGIS soit prêt
```

L'image utilisée : **postgis/postgis:16-3.4-alpine**
- PostgreSQL 16
- PostGIS 3.4
- SRID 4326 (WGS84) — système de projection standard

### Paramètres de connexion

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=censusmaps
DB_USER=censusmaps
DB_PASSWORD=changeme
```

Ces paramètres sont définis dans `docker-compose.yml` et `.env` respectif.

---

## 2. Exécuter les migrations TypeORM

Les migrations créent :
- **3 tables** : `communes`, `rues`, `recensement`, `geocoded_addresses`
- **9 index** : B-tree et GiST spatial pour les requêtes géocodage et voisinage

```bash
cd packages/db-migrations

# Compiler les migrations (TypeScript → JavaScript)
npm run build

# Exécuter les migrations sur PostgreSQL
npm run migration:run

# ✔ 3 migrations exécutées avec succès
```

### Migrations appliquées

| Migration | Contenu |
|-----------|---------|
| `1744905600000-EnablePostGIS` | Active les extensions `postgis` + `unaccent` |
| `1744905601000-CreateCensusTables` | Crée 4 tables avec FK et contraintes |
| `1744905602000-CreateIndexes` | Crée 9 index (B-tree + GiST spatial) |

---

## 3. Démarrer l'API NestJS

```bash
cd apps/api

# Copier le .env de configuration
cp .env.example .env

# Installer les dépendances
npm install

# Démarrer en développement (watch mode)
npm run start:dev

# → API disponible sur http://localhost:3000/api
# → Swagger UI sur http://localhost:3000/api/docs
```

### Endpoints disponibles

```bash
# Communes
curl http://localhost:3000/api/communes
curl http://localhost:3000/api/communes/1

# Recensements
curl 'http://localhost:3000/api/census?communeId=1&year=1896'
curl 'http://localhost:3000/api/census/years?communeId=1'

# Voisinage (PostGIS ST_DWithin)
curl 'http://localhost:3000/api/census/neighbors?lat=47.9&lon=1.9&year=1896&radius=500'

# Individu
curl http://localhost:3000/api/census/person/pid-DUPONT-JEAN-1851
curl http://localhost:3000/api/census/person/pid-DUPONT-JEAN-1851/mobility

# Ménage
curl http://localhost:3000/api/census/household/45234-1896-0001
```

---

## 4. Importer des données de test

```bash
# Insérer quelques communes de test
docker compose exec db psql -U censusmaps censusmaps -c "
  INSERT INTO communes (code_insee, nom) VALUES
    ('45234', 'Orléans'),
    ('75056', 'Paris'),
    ('69123', 'Lyon')
  ON CONFLICT (code_insee) DO NOTHING;
"

# Insérer quelques recensements de test
docker compose exec db psql -U censusmaps censusmaps -c "
  INSERT INTO recensement (year, commune_id, household_id, person_ref, family_name, given_name, profession, street, lat, lon, source) VALUES
    (1896, 1, '45234-1896-0001', 'pid-DUPONT-JEAN', 'Dupont', 'Jean', 'Menuisier', 'Rue de Bourgogne', 47.9025, 1.909, 'FranceArchives'),
    (1896, 1, '45234-1896-0001', 'pid-DUPONT-MARIE', 'Dupont', 'Marie', NULL, 'Rue de Bourgogne', 47.9025, 1.909, 'FranceArchives'),
    (1896, 1, '45234-1896-0002', 'pid-MARTIN-PIERRE', 'Martin', 'Pierre', 'Boulanger', 'Rue de Bourgogne', 47.9027, 1.9092, 'FranceArchives');
"
```

Tester ensuite l'API :
```bash
curl 'http://localhost:3000/api/census?communeId=1&year=1896'
```

---

## 5. Arrêter l'environnement

```bash
# Arrêter le conteneur (données persistent dans le volume Docker)
docker compose stop db

# Redémarrer le conteneur
docker compose start db

# Supprimer complètement le conteneur et les données
docker compose down -v
```

---

## Dépannage

### `ECONNREFUSED` lors des migrations
→ Vérifier que Docker Desktop est en cours d'exécution et que le conteneur est healthy
```bash
docker compose ps db  # doit voir "Up X seconds (healthy)"
```

### `role "censusmaps" does not exist`
→ Le conteneur n'a pas terminé son initialisation. Attendre 10-15 secondes.
```bash
docker compose logs db | tail -20  # voir les logs d'init
```

### Erreurs de géométrie PostGIS
→ Vérifier que PostGIS est activé
```bash
docker compose exec db psql -U censusmaps censusmaps -c "SELECT PostGIS_version();"
```

---

## Prochaines étapes

- **US-03** : Frontend React + React-Leaflet pour la carte interactive
- **US-04** : Recherche et suggestions d'individus
- **US-07** : Script ETL d'import de fichiers CSV Socface/FranceArchives
