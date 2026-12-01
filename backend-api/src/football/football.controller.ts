import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { FootballService } from './football.service.js';
import { FootballPredictionService } from './football-prediction.service.js';
import { FootballMatchQueryDto } from './dto/football-match-query.dto.js';

@Controller('football')
export class FootballController {
  constructor(
    private readonly footballService: FootballService,
    private readonly predictionService: FootballPredictionService,
  ) {}

  @Get('fixtures')
  syncFixtures(@Query() query: FootballMatchQueryDto) {
    return this.footballService.syncMatches(query);
  }

  @Get('fixtures/:footballDataId/prediction')
  getPrediction(@Param('footballDataId', ParseIntPipe) footballDataId: number) {
    return this.predictionService.getOrGenerate(footballDataId);
  }

  @Get('fixtures/:footballDataId')
  async getFixture(
    @Param('footballDataId', ParseIntPipe) footballDataId: number,
  ) {
    const match = await this.footballService.findMatch(footballDataId);
    if (!match) {
      throw new NotFoundException(
        'Fixture was not found. Sync fixtures first.',
      );
    }
    return match;
  }
}
