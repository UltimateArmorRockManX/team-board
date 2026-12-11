export type Config = { production: boolean; port: number; host: string; databaseUrl: string; allowedOrigins: string[]; writeToken: string };
export function readConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const production = env.NODE_ENV === 'production';
  const port = Number(env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  const databaseUrl = env.DATABASE_URL ?? (production ? '' : 'file:./dev.db');
  if (!databaseUrl || (production && !/^postgres(ql)?:\/\//.test(databaseUrl))) throw new Error('Production requires a PostgreSQL DATABASE_URL');
  const allowedOrigins = (env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean);
  for (const origin of allowedOrigins) {
    let parsed: URL;
    try { parsed = new URL(origin); } catch { throw new Error('Invalid ALLOWED_ORIGINS'); }
    if (parsed.origin !== origin || (production && parsed.protocol !== 'https:') || !['https:', 'http:'].includes(parsed.protocol)) throw new Error('ALLOWED_ORIGINS must contain exact origins (HTTPS in production)');
  }
  const writeToken = env.WRITE_TOKEN ?? '';
  if (production && (!allowedOrigins.length || writeToken.length < 32)) throw new Error('Production requires ALLOWED_ORIGINS and WRITE_TOKEN (at least 32 characters)');
  return { production, port, host: production ? '0.0.0.0' : '127.0.0.1', databaseUrl, allowedOrigins, writeToken };
}
export const config = readConfig();
