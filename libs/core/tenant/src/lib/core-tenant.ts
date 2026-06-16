// Placeholder: Multi-tenant context — to be implemented in phase 2
// This library will expose:
//   - TenantInterceptor (Angular HTTP interceptor adding X-Tenant-Id header)
//   - TenantService (holds the current tenant context)
//   - TenantMiddleware (NestJS middleware that resolves tenant from X-Tenant-Id)
//   - TenantAware decorator (NestJS — injects tenant into request context)
//   Multi-tenancy model: one PostgreSQL schema per tenant

export const TENANT_PLACEHOLDER = 'core-tenant — multi-tenant context (phase 2)';
