import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Commune } from "./commune.entity";
import { CommunesController } from "./communes.controller";
import { CommunesService } from "./communes.service";

/** Module NestJS du domaine communes (controller + service + repository). */
@Module({
  imports: [TypeOrmModule.forFeature([Commune])],
  controllers: [CommunesController],
  providers: [CommunesService],
  exports: [CommunesService],
})
export class CommunesModule {}
