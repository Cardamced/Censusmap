import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

/**
 * Point d'entrée HTTP de l'API NestJS.
 * Initialise validation globale, CORS, préfixe /api et Swagger.
 */

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix("api");

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.enableCors({
    origin: process.env["CORS_ORIGIN"] ?? "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle("CensusMaps API")
    .setDescription(
      "API REST — Cartographie des recensements français 1836–1936",
    )
    .setVersion("0.1.0")
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document);

  const port = parseInt(process.env["PORT"] ?? "3000", 10);
  await app.listen(port);
  console.log(`CensusMaps API démarrée sur http://localhost:${port}/api`);
  console.log(`Swagger disponible sur http://localhost:${port}/api/docs`);
}

void bootstrap();
