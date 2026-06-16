// Shared TypeScript DTOs and interfaces used by both Angular frontends
// and NestJS backends across the entire Edinapp Ecosystem.
// Add domain-agnostic types here; domain-specific types go in each app's lib.

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}

export interface HealthCheckDto {
  status: 'ok' | 'error';
  service: string;
  timestamp?: string;
}
