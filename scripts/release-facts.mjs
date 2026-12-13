#!/usr/bin/env node
/**
 * In CI, after an app's production deploy: whether main holds an app version not released yet.
 * Prints `release`, `version` and `tag` for $GITHUB_OUTPUT and writes the version's notes (from
 * the app's CHANGELOG.md) to the path given, for the GitHub release.
 *   node scripts/release-facts.mjs <app> <notes-file>
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { APPS, releaseNotes, tagOf } from './releases.mjs';

const [app, notesFile] = process.argv.slice(2);
if (!APPS.includes(app) || !notesFile) {
  console.error(`Usage: node scripts/release-facts.mjs <${APPS.join('|')}> <notes-file>`);
  process.exit(1);
}

const { version } = JSON.parse(readFileSync(`apps/${app}/package.json`, 'utf8'));
const tag = tagOf(app, version);
const tagged = execFileSync('git', ['tag', '--list', tag], { encoding: 'utf8' }).trim() !== '';
// 0.0.0 is the version before the first release: nothing to publish.
const release = version !== '0.0.0' && !tagged;
if (release) {
  writeFileSync(notesFile, releaseNotes(readFileSync(`apps/${app}/CHANGELOG.md`, 'utf8'), version));
}
console.log(`release=${release}\nversion=${version}\ntag=${tag}`);
