import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Migration 003 — Crée les index de performance.
 *
 * Index couverts :
 * - B-tree (year, commune_id)        → filtrage principal de la carte
 * - B-tree person_ref                → trajectoire individu
 * - B-tree household_id              → fiche ménage
 * - GIST spatial sur (lon, lat)      → ST_DWithin voisinage
 * - B-tree (commune_id, street)      → géocodage cache
 * - B-tree commune.nom               → recherche commune par nom
 */
export class CreateIndexes1744905602000 implements MigrationInterface {
  name = "CreateIndexes1744905602000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── recensement ───────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_recensement_year_commune
        ON recensement (year, commune_id)
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_recensement_person_ref
        ON recensement (person_ref)
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_recensement_household_id
        ON recensement (household_id)
    `);

    /**
     * Index spatial GiST sur un point géographique dérivé de lat/lon.
     * Permet à ST_DWithin d'utiliser l'index pour les requêtes de voisinage.
     * Utilise la colonne générée (expression index) plutôt qu'une colonne dédiée.
     */
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_recensement_geog
        ON recensement
        USING GIST (
          ST_SetSRID(ST_MakePoint(lon, lat), 4326)
        )
        WHERE lat IS NOT NULL AND lon IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_recensement_family_name
        ON recensement (lower(family_name))
        WHERE family_name IS NOT NULL
    `);

    // ── geocoded_addresses ────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_geocoded_commune_street
        ON geocoded_addresses (commune_id, lower(street))
        WHERE street IS NOT NULL
    `);

    // ── communes ──────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_communes_nom
        ON communes (lower(nom))
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_communes_geom
        ON communes
        USING GIST (geom)
        WHERE geom IS NOT NULL
    `);

    // ── rues ──────────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_rues_commune
        ON rues (commune_id)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_rues_commune`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_communes_geom`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_communes_nom`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_geocoded_commune_street`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_recensement_family_name`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_recensement_geog`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS idx_recensement_household_id`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS idx_recensement_person_ref`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS idx_recensement_year_commune`,
    );
  }
}
