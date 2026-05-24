import { APIRequestContext, APIResponse } from '@playwright/test';
import { AuthCredentials } from '../models/booking.model';

export class AuthAPI {
  constructor(private readonly request: APIRequestContext) {}

  // POST /auth — Creates a new auth token
  // Documented response: 200 { token: string }
  async createToken(credentials: AuthCredentials): Promise<APIResponse> {
    return this.request.post('/auth', {
      data: credentials,
    });
  }
}
