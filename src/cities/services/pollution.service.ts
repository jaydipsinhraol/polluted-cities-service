import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/auth/services/auth.service';
import { WikipediaService } from './wikipedia.service';
import { CityNormalizerService } from '../utils/city-normalizer.service';
import { City, RawCity } from '../types/city.types';

@Injectable()
export class PollutionService {
  private readonly logger = new Logger(PollutionService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly wikipediaService: WikipediaService,
    private readonly cityNormalizerService: CityNormalizerService,
  ) {}

  async fetchPollutionData(
    country?: string,
    page = 1,
    limit = 10,
  ): Promise<{
    page: number;
    limit: number;
    total: number;
    cities: (City & { description: string | null })[];
  }> {
    const token = await this.authService.getToken();
    const url = `${this.configService.get<string>('API_BASE_URL')}/pollution`;

    try {
      this.logger.debug(
        `Fetching pollution data (country=${country ?? 'ALL'}, page=${page}, limit=${limit})`,
      );

      const response = await firstValueFrom(
        this.httpService.get(url, {
          params: { country, page, limit },
          headers: { Authorization: `Bearer ${token}` },
        }),
      );

      const rawCities = response.data.results;
      this.logger.debug(`Received ${rawCities.length} raw results from API`);

      // Step 1: Normalize & validate
      const validCities =
        this.cityNormalizerService.filterValidCities(rawCities);
      this.logger.debug(
        `→ ${validCities.length} valid cities after normalization`,
      );

      // Step 2: Deduplicate
      const uniqueCities =
        this.cityNormalizerService.removeDuplicates(validCities);
      this.logger.debug(
        `→ ${uniqueCities.length} unique cities after deduplication`,
      );

      // Step 3: Enrich with Wikipedia
      const enrichedCities = await Promise.all(
        uniqueCities.map(async (city) => {
          try {
            const description = await this.wikipediaService.getCityDescription(
              city.name,
            );
            return { ...city, description };
          } catch {
            this.logger.warn(
              `Wikipedia description not found for: ${city.name}`,
            );
            return { ...city, description: null };
          }
        }),
      );

      // Step 4: Apply pagination after filtering
      const total = uniqueCities.length;

      const start = (page - 1) * limit;
      const end = page * limit;
      const paginatedCities = enrichedCities.slice(start, end);

      return {
        page,
        limit,
        total,
        cities: paginatedCities,
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch pollution data: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
