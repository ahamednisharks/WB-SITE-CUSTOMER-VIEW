// Vitest can't find its runner on Windows when the folder path starts with a lower-case
// drive letter, as it does in VS Code's terminal. So this runs the tests from "D:", not "d:".
import { spawnSync } from 'node:child_process';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const args = [
  'node_modules/@angular/cli/bin/ng.js',
  'test',
  '--watch=false',
  ...process.argv.slice(2),
];
process.exit(spawnSync(process.execPath, args, { cwd, stdio: 'inherit' }).status ?? 1);
