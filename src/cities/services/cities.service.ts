import { Injectable } from '@nestjs/common';
import { PollutionService } from './pollution.service';

@Injectable()
export class CitiesService {
  constructor(private readonly pollutionService: PollutionService) {}

  async getCities(country?: string, page = 1, limit = 10) {
    const pollutionData = await this.pollutionService.fetchPollutionData(
      country,
      page,
      limit,
    );

    return {
      page: pollutionData.page,
      limit: pollutionData.limit,
      total: pollutionData.total,
      cities: pollutionData.cities,
    };
  }
}
