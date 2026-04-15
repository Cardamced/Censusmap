import "dotenv/config";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Commune } from "./communes/commune.entity";
import { CommunesModule } from "./communes/communes.module";
import { Recensement } from "./census/recensement.entity";
import { CensusModule } from "./census/census.module";
import { Rue } from "./rues/rue.entity";
import { GeocodedAddress } from "./geocode/geocoded-address.entity";

/**
 * Module racine de l'API.
 * Agrège la configuration TypeORM et les modules métier exposés.
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: "postgres" as const,
        host: process.env["DB_HOST"] ?? "localhost",
        port: parseInt(process.env["DB_"] ?? "5432", 10),
        username: process.env["DB_USER"] ?? "censusmaps",
        password: process.env["DB_PASSWORD"] ?? "changeme",
        database: process.env["DB_NAME"] ?? "censusmaps",
        entities: [Commune, Rue, Recensement, GeocodedAddress],
        synchronize: false,
        logging: process.env["NODE_ENV"] !== "production",
      }),
    }),
    CommunesModule,
    CensusModule,
  ],
})
export class AppModule {}
