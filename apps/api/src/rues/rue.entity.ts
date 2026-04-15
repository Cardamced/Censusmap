import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Commune } from "../communes/commune.entity";

/**
 * Entité TypeORM de la table rues.
 * Stocke le nom et le tracé géométrique d'une rue de commune.
 */
@Entity("rues")
export class Rue {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne("Commune", "rues", { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "commune_id" })
  commune: Commune | null;

  @Column({ name: "commune_id", nullable: true })
  communeId: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  nom: string | null;

  /**
   * Géométrie PostGIS — tracé de la rue (LineString WGS84).
   */
  @Column({
    type: "geometry",
    spatialFeatureType: "LineString",
    srid: 4326,
    nullable: true,
  })
  geom: string | null;
}
