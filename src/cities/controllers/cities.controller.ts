import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CitiesService } from '../services/cities.service';

@ApiTags('cities')
@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of most polluted cities by country' })
  @ApiResponse({
    status: 200,
    description: 'List of cities returned successfully.',
  })
  @ApiQuery({
    name: 'country',
    required: false,
    type: String,
    description: 'Country filter',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size limit',
  })
  async getCities(
    @Query('country') country?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.citiesService.getCities(country, Number(page), Number(limit));
  }
}
