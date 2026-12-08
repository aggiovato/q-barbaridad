// Fails when app code bypasses the semantic token layer: raw colour literals or `--ref-*`
// primitives outside packages/ui/src/styles/. Adapted from super3t's check.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOTS = ['apps/store/app', 'apps/erp/src', 'packages/ui/src'];
const ALLOWED = join('packages', 'ui', 'src', 'styles');
const EXTENSIONS = ['.css', '.ts', '.tsx'];
const RULES = [
  { pattern: /#[0-9a-fA-F]{3,8}\b(?![-\w])/g, message: 'raw hex colour; use a semantic token' },
  {
    pattern: /\b(?:rgb|rgba|hsl|hsla|oklch)\(/g,
    message: 'raw colour function; use a semantic token',
  },
  { pattern: /--ref-[\w-]+/g, message: 'primitive token; use a semantic token' },
];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (EXTENSIONS.some((ext) => path.endsWith(ext)) && !path.startsWith(ALLOWED)) yield path;
  }
}

const problems = [];
for (const root of ROOTS) {
  for (const file of files(root)) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, index) => {
        for (const { pattern, message } of RULES) {
          for (const match of line.matchAll(pattern)) {
            problems.push(`${relative('.', file)}:${index + 1}  ${match[0]}  ${message}`);
          }
        }
      });
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} token problem(s).`);
  process.exit(1);
}
console.log('Tokens: no raw colours in app code.');
