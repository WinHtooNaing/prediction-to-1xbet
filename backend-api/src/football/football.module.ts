import { Module } from '@nestjs/common';
import { FootballController } from './football.controller.js';
import { FootballDataClient } from './football-data.client.js';
import { FootballPredictionService } from './football-prediction.service.js';
import { FootballService } from './football.service.js';
import { GroqPredictionGenerator } from './groq-prediction.generator.js';

@Module({
  controllers: [FootballController],
  providers: [
    FootballDataClient,
    FootballPredictionService,
    FootballService,
    GroqPredictionGenerator,
  ],
})
export class FootballModule {}
