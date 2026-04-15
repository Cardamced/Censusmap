import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Recensement } from "./recensement.entity";
import { CensusController } from "./census.controller";
import { CensusService } from "./census.service";

/** Module NestJS du domaine recensement (controller + service + repository). */
@Module({
  imports: [TypeOrmModule.forFeature([Recensement])],
  controllers: [CensusController],
  providers: [CensusService],
  exports: [CensusService],
})
export class CensusModule {}
