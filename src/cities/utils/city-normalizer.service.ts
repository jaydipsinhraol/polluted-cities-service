import { Injectable, Logger } from '@nestjs/common';
import { City, RawCity } from '../types/city.types';

@Injectable()
export class CityNormalizerService {
  private readonly logger = new Logger(CityNormalizerService.name);

  /**
   * Patterns that mark an entry as invalid (not a real city).
   */
  private readonly invalidPatterns = [
    /monitoring/i,
    /station/i,
    /powerplant/i,
    /industrial/i,
    /unknown/i,
    /district/i,
    /zone/i,
    /area/i,
    /alpha/i,
    /test/i,
    /Indutral Zon/i,
  ];

  /**
   * Step 1: Normalize a city name
   */
  normalizeCityName(name: string | null): string | null {
    if (!name) {
      this.logger.debug(`[normalizeCityName] Rejected: name is null/undefined`);
      return null;
    }

    const original = name;
    let cleaned = name.trim();

    // Remove text in parentheses
    cleaned = cleaned.replace(/\(.*?\)/g, '');

    // Reject invalid keywords
    if (this.invalidPatterns.some((p) => p.test(cleaned))) {
      this.logger.debug(
        `[normalizeCityName] Rejected by invalid pattern: "${cleaned}" (original: "${original}")`,
      );
      return null;
    }

    // Remove unwanted characters but keep letters (including Polish diacritics), digits, spaces, hyphens, dots, apostrophes
    cleaned = cleaned.replace(/[^a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s\-\.'’]/g, '');
    // Normalize diacritics
    cleaned = cleaned.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // Collapse spaces
    cleaned = cleaned.replace(/\s+/g, ' ').trim();

    if (!cleaned) {
      this.logger.debug(
        `[normalizeCityName] Rejected: empty after cleanup (original: "${original}")`,
      );
      return null;
    }

    // Capitalize
    // cleaned = cleaned
    //   .split(' ')
    //   .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    //   .join(' ');

    // Capitalize each word properly
    cleaned = cleaned
      .split(' ')
      .filter((word) => word.length > 0)
      .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    this.logger.debug(`[normalizeCityName] OK: "${original}" -> "${cleaned}"`);
    return cleaned;
  }

  /**
   * Type guard: ensure city object is valid.
   */
  private isCity(c: { name: string | null; pollution: number }): c is City {
    return typeof c.name === 'string' && c.name.length > 0;
  }

  /**
   * Step 2+3: Filter & normalize
   */
  filterValidCities(cities: RawCity[]): City[] {
    this.logger.debug(`[filterValidCities] Incoming count: ${cities.length}`);

    const normalized = cities.map((c) => ({
      ...c,
      name: this.normalizeCityName(c.name),
    }));

    const valid = normalized.filter((c): c is City => this.isCity(c));
    this.logger.debug(
      `[filterValidCities] After normalization & validation: ${valid.length} valid / ${cities.length} total`,
    );

    return valid;
  }

  /**
   * Step 4: Remove duplicates by city name.
   */
  removeDuplicates(cities: City[]): City[] {
    this.logger.debug(`[removeDuplicates] Incoming count: ${cities.length}`);

    const cityMap = new Map<string, City>();

    for (const city of cities) {
      const existing = cityMap.get(city.name);

      if (!existing || city.pollution > existing.pollution) {
        this.logger.debug(
          `[removeDuplicates] SET "${city.name}" -> pollution=${city.pollution}`,
        );
        cityMap.set(city.name, city);
      } else {
        this.logger.debug(
          `[removeDuplicates] SKIP "${city.name}" pollution=${city.pollution} (existing=${existing.pollution})`,
        );
      }
    }

    const out = Array.from(cityMap.values());
    this.logger.debug(`[removeDuplicates] Result count: ${out.length}`);
    return out;
  }
}
