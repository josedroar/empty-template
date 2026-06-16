export default () => ({
  port: parseInt(process.env['PORT'] ?? '3001', 10),
  database: {
    url: process.env['DATABASE_URL'] ?? '',
  },
  redis: {
    url: process.env['REDIS_URL'] ?? 'redis://localhost:6379',
  },
  jwt: {
    accessSecret: process.env['JWT_ACCESS_SECRET'] ?? 'CHANGE_ME_access',
    refreshSecret: process.env['JWT_REFRESH_SECRET'] ?? 'CHANGE_ME_refresh',
    accessExpiresIn: process.env['JWT_ACCESS_EXPIRES_IN'] ?? '15m',
    refreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] ?? '7d',
    refreshExpiresInSeconds: 7 * 24 * 60 * 60,
  },
  permissionsCacheTtlSeconds: parseInt(
    process.env['PERMISSIONS_CACHE_TTL_SECONDS'] ?? '120',
    10,
  ),
});
