import "dotenv/config";
import { DataSource } from "typeorm";
import path from "path";

/**
 * DataSource dédié aux migrations SQL du package db-migrations.
 * Utilisé uniquement par TypeORM CLI pour appliquer/revert les migrations.
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env["DB_HOST"] ?? "localhost",
  port: parseInt(process.env["DB_PORT"] ?? "5432", 10),
  username: process.env["DB_USER"] ?? "censusmaps",
  password: process.env["DB_PASSWORD"] ?? "changeme",
  database: process.env["DB_NAME"] ?? "censusmaps",
  entities: [],
  migrations: [path.join(__dirname, "migrations", "*.js")],
  synchronize: false,
  logging: true,
});
