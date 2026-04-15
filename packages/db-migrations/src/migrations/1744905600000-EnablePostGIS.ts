import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Migration 001 — Active l'extension PostGIS.
 * Doit être exécutée avec un rôle superuser ou rds_superuser.
 */
export class EnablePostGIS1744905600000 implements MigrationInterface {
  name = "EnablePostGIS1744905600000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS unaccent`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Ne pas désactiver PostGIS en revert — risque de perte de données géospatiales
    // Si nécessaire : DROP EXTENSION postgis CASCADE;
  }
}
