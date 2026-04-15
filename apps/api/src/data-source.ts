import "dotenv/config";
import { DataSource } from "typeorm";
import { Commune } from "./communes/commune.entity";
import { GeocodedAddress } from "./geocode/geocoded-address.entity";
import { Recensement } from "./census/recensement.entity";
import { Rue } from "./rues/rue.entity";

/**
 * DataSource utilisée par TypeORM CLI pour les migrations.
 * Aussi importée par AppModule via TypeOrmModule.forRootAsync().
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env["DB_HOST"] ?? "localhost",
  port: parseInt(process.env["DB_PORT"] ?? "5432", 10),
  username: process.env["DB_USER"] ?? "censusmaps",
  password: process.env["DB_PASSWORD"] ?? "changeme",
  database: process.env["DB_NAME"] ?? "censusmaps",
  entities: [Commune, Rue, Recensement, GeocodedAddress],
  migrations: ["dist/migrations/*.js"],
  synchronize: false,
  logging: process.env["NODE_ENV"] !== "production",
});
