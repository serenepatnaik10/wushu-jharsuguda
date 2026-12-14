import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMIT = 400;
const ROOTS = ['client/src', 'server/src'];

// Legacy files that already exceed LIMIT. Each entry is a ceiling: the file
// must not grow beyond it. Do not add new entries — split oversize files
// instead, then remove their entry here.
const LEGACY_MAX_LINES = {
  'client/src/modules/admin/cmsConfig.js': 543,
  'client/src/modules/public/AchievementsPage.jsx': 615,
  'server/src/models/ContentCollections.js': 486,
  'server/src/modules/public/public.routes.js': 514,
  'server/src/seed/seedData.js': 2242,
  'server/src/shared/validators.js': 442,
};

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));

function toPosix(filePath) {
  return filePath.split(sep).join('/');
}

function countLines(content) {
  if (content.length === 0) return 0;
  return content.split('\n').length - (content.endsWith('\n') ? 1 : 0);
}

function collectFiles(dir, files) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, files);
    } else if (entry.isFile() && /\.(js|jsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

const failures = [];
let checked = 0;

for (const root of ROOTS) {
  const files = collectFiles(join(rootDir, root), []);
  for (const file of files) {
    checked += 1;
    const relPath = toPosix(relative(rootDir, file));
    const lines = countLines(readFileSync(file, 'utf8'));
    const legacyCeiling = LEGACY_MAX_LINES[relPath];
    if (legacyCeiling !== undefined) {
      if (lines > legacyCeiling) {
        failures.push(`${relPath} has ${lines} lines, above its legacy ceiling of ${legacyCeiling}. ` + 'Split this file instead of growing it.');
      } else if (lines <= LIMIT) {
        console.warn(`${relPath} is now ${lines} lines (at or under the ${LIMIT}-line limit); ` + 'remove its legacy entry from scripts/check-file-size.mjs.');
      }
    } else if (lines > LIMIT) {
      failures.push(`${relPath} has ${lines} lines, exceeding the ${LIMIT}-line limit.`);
    }
  }
}

if (failures.length > 0) {
  console.error(`File-size check failed (${checked} files checked):`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log(`File-size check passed: ${checked} files checked, none exceeds ${LIMIT} lines ` + `(${Object.keys(LEGACY_MAX_LINES).length} legacy files at or below their ceilings).`);
