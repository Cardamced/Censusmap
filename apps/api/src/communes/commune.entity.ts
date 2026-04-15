import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Recensement } from "../census/recensement.entity";
import { Rue } from "../rues/rue.entity";

/**
 * Entité TypeORM de la table communes.
 * Sert de source de vérité pour les métadonnées géographiques communales.
 */
@Entity("communes")
export class Commune {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "code_insee", type: "varchar", length: 10, unique: true })
  codeInsee: string;

  @Column({ type: "varchar", length: 255 })
  nom: string;

  /**
   * Géométrie PostGIS — stockée en WKB.
   * Utiliser ST_AsGeoJSON() pour sérialiser vers JSON.
   */
  @Column({
    type: "geometry",
    spatialFeatureType: "MultiPolygon",
    srid: 4326,
    nullable: true,
  })
  geom: string | null;

  @OneToMany("Recensement", "commune")
  recensements: Recensement[];

  @OneToMany("Rue", "commune")
  rues: Rue[];
}
