import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
let commit = 'development';
try {
  commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
} catch {}

let releaseNotes = [];
if (existsSync('release-notes.json')) {
  try {
    const parsed = JSON.parse(readFileSync('release-notes.json', 'utf8'));
    if (Array.isArray(parsed)) releaseNotes = parsed.filter((x) => typeof x === 'string');
  } catch {}
}

const builtAt = new Date().toISOString();
const buildId = `${builtAt.replace(/\D/g, '').slice(0, 14)}-${commit}`;
const info = { version: pkg.version, buildId, commit, builtAt };

mkdirSync('src/app/core/version', { recursive: true });
writeFileSync(
  'src/app/core/version/build-info.ts',
  `export interface BuildInfo {\n  readonly version: string;\n  readonly buildId: string;\n  readonly commit: string;\n  readonly builtAt: string;\n}\n\nexport const BUILD_INFO: BuildInfo = ${JSON.stringify(info)} as const;\n`,
);
writeFileSync(
  'public/version.json',
  JSON.stringify({ ...info, releasedAt: builtAt, releaseNotes }, null, 2) + '\n',
);
