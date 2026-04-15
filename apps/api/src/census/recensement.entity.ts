import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Commune } from "../communes/commune.entity";

/**
 * Entité TypeORM de la table recensement.
 * Représente un individu recensé à une année et une adresse donnée.
 */
@Entity("recensement")
@Index("idx_recensement_year_commune", ["year", "communeId"])
@Index("idx_recensement_person_ref", ["personRef"])
@Index("idx_recensement_household_id", ["householdId"])
export class Recensement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "integer" })
  year: number;

  @ManyToOne("Commune", "recensements", {
    nullable: true,
    onDelete: "SET NULL",
  })
  @JoinColumn({ name: "commune_id" })
  commune: Commune | null;

  @Column({ name: "commune_id", nullable: true })
  communeId: number | null;

  @Column({ name: "household_id", type: "varchar", length: 64, nullable: true })
  householdId: string | null;

  @Column({ name: "person_ref", type: "varchar", length: 64, nullable: true })
  personRef: string | null;

  @Column({ name: "family_name", type: "varchar", length: 255, nullable: true })
  familyName: string | null;

  @Column({ name: "given_name", type: "varchar", length: 255, nullable: true })
  givenName: string | null;

  @Column({ type: "integer", nullable: true })
  age: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  profession: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  street: string | null;

  @Column({ name: "house_number", type: "varchar", length: 20, nullable: true })
  houseNumber: string | null;

  @Column({ name: "is_head_of_household", type: "boolean", default: false })
  isHeadOfHousehold: boolean;

  /**
   * Latitude WGS84 (EPSG:4326).
   * Utilisé avec lon pour construire un point PostGIS à la volée :
   *   ST_SetSRID(ST_MakePoint(lon, lat), 4326)
   */
  @Column({ type: "double precision", nullable: true })
  lat: number | null;

  @Column({ type: "double precision", nullable: true })
  lon: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  source: string | null;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}
