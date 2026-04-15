# Backlog — CensusMaps

> Cartographie interactive des recensements français 1836–1936
> Dernière mise à jour : 15 avril 2026

---

## US-01 — Initialiser l'API NestJS et le module Census

**En tant que** développeur back-end
**Je veux** disposer d'une API NestJS fonctionnelle avec les endpoints REST de base pour les communes et les recensements
**Afin de** fournir une base solide sur laquelle tous les autres modules peuvent s'appuyer

**Critères d'acceptation :**
- [ ] Le projet NestJS est initialisé dans `apps/api` avec TypeScript strict
- [ ] Le module `CommunesModule` expose `GET /api/communes` et `GET /api/communes/:id`
- [ ] Le module `CensusModule` expose `GET /api/census?communeId=&year=` (paginé)
- [ ] Le module `CensusModule` expose `GET /api/census/years?communeId=`
- [ ] Les DTOs sont validés avec `class-validator` et `class-transformer`
- [ ] Les réponses suivent la structure `{ data, page, limit, total }`
- [ ] Les tests unitaires couvrent les services à ≥ 80 %
- [ ] Swagger (`@nestjs/swagger`) est configuré sur `/api/docs`

**Branche git :** feature/US-01-init-api-nestjs
**Priorité :** P1

---

## US-02 — Créer le schéma BDD PostgreSQL/PostGIS (migrations TypeORM)

**En tant que** développeur back-end
**Je veux** disposer d'un schéma de base de données versionné avec TypeORM et PostGIS
**Afin de** stocker et interroger efficacement les données géoréférencées de recensement

**Critères d'acceptation :**
- [ ] L'extension PostGIS est activée dans la migration initiale
- [ ] La table `communes` est créée avec la colonne `geom GEOMETRY(MULTIPOLYGON, 4326)`
- [ ] La table `recensement` est créée avec colonnes `lat`, `lon` et index spatial
- [ ] La table `geocoded_addresses` est créée avec index sur `(commune_id, street)`
- [ ] Les migrations sont rejouables (`npm run migration:run`) et réversibles (`migration:revert`)
- [ ] Les entités TypeORM correspondent exactement au schéma SQL défini dans les conventions
- [ ] Un seed de données de test (10 communes, 50 individus) est disponible pour le dev

**Branche git :** feature/US-02-schema-bdd-postgis
**Priorité :** P1

---

## US-03 — Afficher la carte Leaflet avec marqueurs de ménages

**En tant que** généalogiste
**Je veux** voir sur une carte interactive les ménages d'une commune pour une année de recensement donnée
**Afin de** me repérer géographiquement dans le quartier de mes ancêtres

**Critères d'acceptation :**
- [ ] La carte Leaflet s'affiche centrée sur la commune sélectionnée
- [ ] Les tuiles OpenStreetMap sont chargées (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`)
- [ ] Chaque ménage est représenté par un marqueur `<Marker>` avec popup de base
- [ ] Un sélecteur d'année (`<YearSelector>`) filtre les données affichées
- [ ] Les marqueurs sont chargés depuis `GET /api/census?communeId=&year=` (paginé)
- [ ] Le composant gère le cas "aucun résultat" (message vide)
- [ ] La carte est responsive (mobile-first)
- [ ] Les coordonnées `null` sont ignorées (ménages non géocodés non affichés)

**Branche git :** feature/US-03-carte-leaflet-menages
**Priorité :** P1

---

## US-04 — Rechercher un individu par nom/prénom

**En tant que** généalogiste
**Je veux** saisir un nom et/ou un prénom pour retrouver un individu dans les recensements
**Afin de** localiser rapidement un ancêtre sur la carte sans connaître sa commune exacte

**Critères d'acceptation :**
- [ ] Le composant `<SearchBar>` propose une saisie avec suggestions en temps réel (debounce 300 ms)
- [ ] L'endpoint `GET /api/census?familyName=&givenName=` filtre les résultats (paginé)
- [ ] La recherche est insensible à la casse et aux accents
- [ ] Les résultats affichent : nom, prénom, année, commune, rue
- [ ] Un clic sur un résultat centre la carte sur le marqueur correspondant
- [ ] La recherche par commune seule est également supportée
- [ ] Un message d'erreur s'affiche si aucun résultat n'est trouvé

**Branche git :** feature/US-04-recherche-individu
**Priorité :** P1

---

## US-05 — Tracer la trajectoire d'un individu sur plusieurs recensements

**En tant que** généalogiste
**Je veux** visualiser sur la carte les déplacements géographiques d'un individu entre différents recensements
**Afin de** comprendre les migrations de ma famille au fil des décennies

**Critères d'acceptation :**
- [ ] L'endpoint `GET /api/census/person/:personRef/mobility` retourne `[{ year, lat, lon, street, commune }]`
- [ ] Le composant `<MobilityTrack>` trace une polyligne `<Polyline>` entre les positions
- [ ] Chaque point de la trajectoire est annoté avec l'année et la rue
- [ ] Les points sont reliés dans l'ordre chronologique
- [ ] Un panneau latéral liste les étapes de la trajectoire
- [ ] Si un seul recensement existe, un marqueur simple est affiché (pas de polyligne)
- [ ] La trajectoire est accessible depuis la fiche individu

**Branche git :** feature/US-05-trajectoire-individu
**Priorité :** P2

---

## US-06 — Afficher le voisinage d'un ménage dans un rayon donné

**En tant que** généalogiste
**Je veux** voir les ménages situés à proximité d'une adresse pour une année donnée
**Afin de** identifier les voisins de mes ancêtres (famille, collègues, etc.)

**Critères d'acceptation :**
- [ ] L'endpoint `GET /api/census/neighbors?lat=&lon=&radius=500&year=` utilise `ST_DWithin` (PostGIS)
- [ ] Le rayon par défaut est 500 m, paramétrable de 100 m à 2000 m
- [ ] Le composant `<NeighborhoodView>` affiche un cercle `<Circle>` sur la carte
- [ ] Les ménages dans le rayon sont listés dans un panneau latéral
- [ ] Les résultats sont triés par distance croissante
- [ ] Le ménage de référence est mis en évidence (marqueur différent)
- [ ] Les résultats sont paginés (`?page=&limit=`)

**Branche git :** feature/US-06-voisinage-rayon
**Priorité :** P2

---

## US-07 — Importer un fichier CSV de recensement (script ETL)

**En tant qu'** administrateur / curateur de données
**Je veux** importer un fichier CSV de recensement Socface/FranceArchives dans la base de données
**Afin de** alimenter la plateforme avec des données réelles sans intervention manuelle

**Critères d'acceptation :**
- [ ] Le script `scripts/import-census.ts` accepte `--file`, `--year`, `--commune-id` en arguments
- [ ] Le CSV est parsé avec validation de chaque ligne (colonnes obligatoires vérifiées)
- [ ] Les lignes invalides sont loguées dans `scripts/logs/import-errors.log` et ignorées
- [ ] L'import utilise une transaction TypeORM (rollback complet en cas d'erreur critique)
- [ ] Le script détecte et ignore les doublons sur `person_ref + year`
- [ ] Un rapport final affiche : lignes traitées, importées, ignorées, erreurs
- [ ] L'import de 100 000 lignes s'effectue en moins de 5 minutes (bulk insert)

**Branche git :** feature/US-07-import-csv-etl
**Priorité :** P2

---

## US-08 — Géocoder les adresses via l'API BAN

**En tant qu'** administrateur / curateur de données
**Je veux** géocoder automatiquement les adresses des recensements via l'API Adresse (BAN)
**Afin d'** associer des coordonnées GPS aux individus et les afficher sur la carte

**Critères d'acceptation :**
- [ ] L'endpoint `POST /api/geocode` appelle `https://api-adresse.data.gouv.fr/search/`
- [ ] Les résultats sont mis en cache dans la table `geocoded_addresses`
- [ ] Le cache est consulté avant tout appel réseau (clé : `commune_id + street + house_number`)
- [ ] Les adresses non trouvées sont marquées et ne génèrent pas de nouvelle tentative immédiate
- [ ] Le service respecte le rate-limiting BAN (max 50 req/s)
- [ ] Un script batch `scripts/geocode-batch.ts` géocode les adresses sans coordonnées
- [ ] Les coordonnées résultantes sont écrites dans la table `recensement`

**Branche git :** feature/US-08-geocodage-ban
**Priorité :** P2

---

## US-09 — Afficher les détails d'un ménage complet au clic

**En tant que** généalogiste
**Je veux** accéder à la composition complète d'un ménage en cliquant sur son marqueur sur la carte
**Afin de** visualiser le chef de ménage, son conjoint, ses enfants et domestiques

**Critères d'acceptation :**
- [ ] L'endpoint `GET /api/census/household/:householdId` retourne tous les membres
- [ ] Le composant `<HouseholdCard>` s'affiche dans un panneau ou une modale au clic
- [ ] La fiche liste : nom, prénom, âge, profession, lien avec le chef de ménage
- [ ] Le chef de ménage est mis en évidence (`is_head_of_household = true`)
- [ ] Un lien "Voir la trajectoire" est disponible sur chaque membre (vers US-05)
- [ ] La fiche affiche la source archivistique (`source`)
- [ ] La fermeture de la fiche ne perd pas la position de la carte

**Branche git :** feature/US-09-detail-menage
**Priorité :** P2

---

## US-10 — Version mobile React Native (carte + recherche)

**En tant que** généalogiste en déplacement
**Je veux** accéder à la carte et à la recherche depuis mon smartphone
**Afin de** consulter les recensements sur le terrain, dans les archives ou en famille

**Critères d'acceptation :**
- [ ] L'application React Native fonctionne sur iOS ≥ 15 et Android ≥ 11
- [ ] La carte est intégrée via `react-native-maps` ou `expo-leaflet`
- [ ] La barre de recherche (US-04) est accessible depuis l'écran principal
- [ ] Les fiches ménage (US-09) s'affichent en bottom sheet natif
- [ ] L'application consomme les mêmes endpoints API que le frontend web
- [ ] La navigation est gérée avec `expo-router` ou `react-navigation`
- [ ] Les performances sont acceptables sur un appareil milieu de gamme (60 fps en défilement)
- [ ] Le build Expo est fonctionnel (`expo build` ou EAS Build)

**Branche git :** feature/US-10-mobile-react-native
**Priorité :** P3
