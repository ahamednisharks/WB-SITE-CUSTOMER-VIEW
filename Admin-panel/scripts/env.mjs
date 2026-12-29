// Angular has no built-in .env support, so this writes the values into a file the app imports.
// npm runs it before start, build and test.
import { existsSync, writeFileSync } from 'node:fs';

// Real environment variables win over the file.
if (existsSync('.env')) process.loadEnvFile('.env');

const names = {
  apiUrl: 'API_URL',
  siteUrl: 'SITE_URL',
};
const missing = Object.values(names).filter((name) => !process.env[name]?.trim());
if (missing.length) {
  console.error(
    `Missing settings: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`,
  );
  process.exit(1);
}

const lines = Object.entries(names).map(
  ([key, name]) => `  ${key}: ${JSON.stringify(process.env[name].trim())},`,
);
writeFileSync(
  'src/app/core/env.ts',
  `// Written by scripts/env.mjs. Do not edit.\nexport const env = {\n${lines.join('\n')}\n};\n`,
);
