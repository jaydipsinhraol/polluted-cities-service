import { Injectable, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WikipediaService {
  constructor(
    private readonly httpService: HttpService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly configService: ConfigService,
  ) {}

  async getCityDescription(city: string): Promise<string> {
    const cacheKey = `wiki_${city}`;
    const cached = await this.cacheManager.get<string>(cacheKey);

    if (cached) return cached;

    try {
      const wikiApiUrl = `${this.configService.get<string>('WIKI_API')}/${encodeURIComponent(city)}`;
      const response = await firstValueFrom(this.httpService.get(wikiApiUrl));
      const description = response.data.extract || '';
      await this.cacheManager.set(cacheKey, description, 86400);
      return description;
    } catch {
      return '';
    }
  }
}
