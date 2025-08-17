import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CitiesService } from './services/cities.service';
import { CitiesController } from './controllers/cities.controller';
import { PollutionService } from './services/pollution.service';
import { WikipediaService } from './services/wikipedia.service';
import { AuthModule } from 'src/auth/auth.module';
import { CityNormalizerService } from './utils/city-normalizer.service';

@Module({
  imports: [HttpModule, AuthModule],
  providers: [
    CitiesService,
    PollutionService,
    WikipediaService,
    CityNormalizerService,
  ],
  controllers: [CitiesController],
})
export class CitiesModule {}
