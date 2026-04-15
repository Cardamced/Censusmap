-- Script d'initialisation exécuté une seule fois au premier démarrage du conteneur.
-- L'image postgis/postgis active déjà PostGIS automatiquement sur la base POSTGRES_DB.
-- Ce fichier sert à activer les extensions complémentaires.

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS unaccent;
