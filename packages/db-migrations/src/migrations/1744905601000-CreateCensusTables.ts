import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Migration 002 — Crée les tables principales du schéma CensusMaps.
 */
export class CreateCensusTables1744905601000 implements MigrationInterface {
  name = "CreateCensusTables1744905601000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── communes ──────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS communes (
        id          SERIAL PRIMARY KEY,
        code_insee  VARCHAR(10)  UNIQUE NOT NULL,
        nom         VARCHAR(255) NOT NULL,
        geom        GEOMETRY(MULTIPOLYGON, 4326)
      )
    `);

    // ── rues ──────────────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS rues (
        id          SERIAL PRIMARY KEY,
        commune_id  INTEGER REFERENCES communes(id) ON DELETE SET NULL,
        nom         VARCHAR(255),
        geom        GEOMETRY(LINESTRING, 4326)
      )
    `);

    // ── recensement ───────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS recensement (
        id                   SERIAL PRIMARY KEY,
        year                 INTEGER NOT NULL,
        commune_id           INTEGER REFERENCES communes(id) ON DELETE SET NULL,
        household_id         VARCHAR(64),
        person_ref           VARCHAR(64),
        family_name          VARCHAR(255),
        given_name           VARCHAR(255),
        age                  INTEGER,
        profession           VARCHAR(255),
        street               VARCHAR(255),
        house_number         VARCHAR(20),
        is_head_of_household BOOLEAN NOT NULL DEFAULT FALSE,
        lat                  DOUBLE PRECISION,
        lon                  DOUBLE PRECISION,
        source               VARCHAR(255),
        created_at           TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // ── geocoded_addresses ────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS geocoded_addresses (
        id               SERIAL PRIMARY KEY,
        commune_id       INTEGER REFERENCES communes(id) ON DELETE SET NULL,
        street           VARCHAR(255),
        house_number_min INTEGER,
        house_number_max INTEGER,
        lat              DOUBLE PRECISION,
        lon              DOUBLE PRECISION,
        source           VARCHAR(100)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS geocoded_addresses`);
    await queryRunner.query(`DROP TABLE IF EXISTS recensement`);
    await queryRunner.query(`DROP TABLE IF EXISTS rues`);
    await queryRunner.query(`DROP TABLE IF EXISTS communes`);
  }
}
