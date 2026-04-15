import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Commune } from "../communes/commune.entity";

/**
 * Entité TypeORM du cache de géocodage.
 * Évite de recalculer les coordonnées pour une même adresse.
 */
@Entity("geocoded_addresses")
@Index("idx_geocoded_commune_street", ["communeId", "street"])
export class GeocodedAddress {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne("Commune", { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "commune_id" })
  commune: Commune | null;

  @Column({ name: "commune_id", nullable: true })
  communeId: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  street: string | null;

  @Column({ name: "house_number_min", type: "integer", nullable: true })
  houseNumberMin: number | null;

  @Column({ name: "house_number_max", type: "integer", nullable: true })
  houseNumberMax: number | null;

  @Column({ type: "double precision", nullable: true })
  lat: number | null;

  @Column({ type: "double precision", nullable: true })
  lon: number | null;

  /**
   * Source du géocodage : "ban", "manuel", "nominatim"…
   */
  @Column({ type: "varchar", length: 100, nullable: true })
  source: string | null;
}
