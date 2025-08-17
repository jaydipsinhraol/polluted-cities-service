import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  private token: string | null = null;
  private refreshToken: string | null = null;
  private expiresAt: number | null = null;
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private isTokenExpired() {
    return !this.expiresAt || Date.now() >= this.expiresAt;
  }

  async login() {
    const body = {
      username: this.configService.get<string>('API_USERNAME'),
      password: this.configService.get<string>('API_PASSWORD'),
    };

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.configService.get<string>('API_BASE_URL')}/auth/login`,
          body,
        ),
      );
      this.token = response.data.token;
      this.refreshToken = response.data.refreshToken;
      this.expiresAt = Date.now() + response.data.expiresIn * 1000;
      this.logger.log('Login success, token acquired');
    } catch (err) {
      this.logger.error('Login failed', err);
      throw err;
    }
  }

  async refresh() {
    if (!this.refreshToken) {
      await this.login();
      return;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.configService.get<string>('API_BASE_URL')}/auth/refresh`,
          { refreshToken: this.refreshToken },
        ),
      );
      this.token = response.data.token;
      this.expiresAt = Date.now() + response.data.expiresIn * 1000;
      this.logger.log('Token refreshed successfully');
    } catch (err) {
      this.logger.error('Token refresh failed, re-login required', err);
      await this.login();
    }
  }

  // Get valid token; refresh or login if expired
  async getToken(): Promise<string | null> {
    if (this.isTokenExpired()) {
      await this.refresh();
    }
    return this.token;
  }
}
