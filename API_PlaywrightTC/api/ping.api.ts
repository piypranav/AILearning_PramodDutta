import { APIRequestContext, APIResponse } from '@playwright/test';

export class PingAPI {
  constructor(private readonly request: APIRequestContext) {}

  // GET /ping — Health check to confirm API is up
  // Documented response: HTTP 201 Created
  async healthCheck(): Promise<APIResponse> {
    return this.request.get('/ping');
  }
}
