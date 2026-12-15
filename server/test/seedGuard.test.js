import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { seedAssociationData, validateDemoSeedEnvironment } from '../src/seed/seedData.js';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VALID_PASSWORD = 'LongEnough12345';

function runScript(scriptPath, envOverrides = {}, input) {
  const env = { ...process.env };
  delete env.SEED_DEMO_PASSWORD;
  delete env.NODE_ENV;
  Object.assign(env, envOverrides);
  return spawnSync(process.execPath, [scriptPath], {
    cwd: serverDir,
    env,
    input,
    encoding: 'utf8',
    timeout: 30000,
  });
}

describe('validateDemoSeedEnvironment', () => {
  it('rejects a missing SEED_DEMO_PASSWORD', () => {
    expect(() => validateDemoSeedEnvironment({ NODE_ENV: 'development' })).toThrow(/SEED_DEMO_PASSWORD is required/);
  });

  it('rejects a password shorter than 12 characters', () => {
    expect(() => validateDemoSeedEnvironment({ SEED_DEMO_PASSWORD: 'Short@123' })).toThrow(/at least 12 characters/);
  });

  it('rejects demo seeding in production even with a strong password', () => {
    expect(() => validateDemoSeedEnvironment({ NODE_ENV: 'production', SEED_DEMO_PASSWORD: VALID_PASSWORD })).toThrow(/NODE_ENV=production/);
  });

  it('accepts a 12+ character password outside production', () => {
    expect(validateDemoSeedEnvironment({ SEED_DEMO_PASSWORD: VALID_PASSWORD })).toBe(VALID_PASSWORD);
  });
});

describe('seedAssociationData env guard (runs before any database write)', () => {
  const saved = { ...process.env };

  afterEach(() => {
    process.env = { ...saved };
  });

  it('throws when no demo password is supplied or configured', async () => {
    delete process.env.SEED_DEMO_PASSWORD;
    delete process.env.NODE_ENV;
    await expect(seedAssociationData({})).rejects.toThrow(/SEED_DEMO_PASSWORD is required/);
  });

  it('throws for a short demo password', async () => {
    await expect(seedAssociationData({ demoPassword: 'Short@123' })).rejects.toThrow(/at least 12 characters/);
  });

  it('throws in production', async () => {
    process.env.NODE_ENV = 'production';
    await expect(seedAssociationData({ demoPassword: VALID_PASSWORD })).rejects.toThrow(/NODE_ENV=production/);
  });
});

describe('seed script refuses insecure runs before connecting to the database', () => {
  it('stops when SEED_DEMO_PASSWORD is missing', () => {
    const result = runScript('src/seed/seed.js');
    const output = `${result.stdout}\n${result.stderr}`;
    expect(result.status).not.toBe(0);
    expect(output).toMatch(/Seed refused:.*SEED_DEMO_PASSWORD is required/);
    expect(output).not.toMatch(/Database connected/);
    expect(output).not.toMatch(/Seed completed/);
  });

  it('stops when SEED_DEMO_PASSWORD is shorter than 12 characters', () => {
    const result = runScript('src/seed/seed.js', { SEED_DEMO_PASSWORD: 'Short@123' });
    const output = `${result.stdout}\n${result.stderr}`;
    expect(result.status).not.toBe(0);
    expect(output).toMatch(/Seed refused:.*at least 12 characters/);
    expect(output).not.toMatch(/Database connected/);
  });

  it('refuses to run demo seeding in production', () => {
    const result = runScript('src/seed/seed.js', { NODE_ENV: 'production', SEED_DEMO_PASSWORD: VALID_PASSWORD });
    const output = `${result.stdout}\n${result.stderr}`;
    expect(result.status).not.toBe(0);
    expect(output).toMatch(/Seed refused:.*production/);
    expect(output).not.toMatch(/Database connected/);
  });
});

describe('createPlatformAdmin script input validation (before any database access)', () => {
  it('rejects an invalid email', () => {
    const result = runScript('src/seed/createPlatformAdmin.js', {}, 'not-an-email\n');
    const output = `${result.stdout}\n${result.stderr}`;
    expect(result.status).not.toBe(0);
    expect(output).toMatch(/valid email/);
    expect(output).not.toMatch(/Database connected/);
  });

  it('rejects a password shorter than the general 10-character minimum', () => {
    const result = runScript('src/seed/createPlatformAdmin.js', {}, 'admin@test.local\nShort@123\n');
    const output = `${result.stdout}\n${result.stderr}`;
    expect(result.status).not.toBe(0);
    expect(output).toMatch(/at least 10 characters/);
    expect(output).not.toMatch(/Database connected/);
  });

  it('rejects mismatched password confirmation', () => {
    const result = runScript('src/seed/createPlatformAdmin.js', {}, `admin@test.local\n${VALID_PASSWORD}\nDifferent12345\n`);
    const output = `${result.stdout}\n${result.stderr}`;
    expect(result.status).not.toBe(0);
    expect(output).toMatch(/do not match/);
    expect(output).not.toMatch(/Database connected/);
  });
});
