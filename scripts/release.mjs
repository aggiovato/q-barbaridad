#!/usr/bin/env node
/**
 * Prepares an app's release PR: `task release:store -- minor` (or `release:erp`; patch, minor,
 * major). From an up-to-date main with a clean tree it bumps apps/<app>/package.json, turns the
 * app's «Unreleased» into the version, commits `chore(release): <app> vX.Y.Z` on
 * `release/<app>-vX.Y.Z` and pushes it. Merging that PR is the release: CI deploys the app, tags
 * it, publishes the GitHub release and tells the portfolio. Never tag by hand.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { APPS, cutRelease, nextVersion, tagOf } from './releases.mjs';

const [app, part] = process.argv.slice(2);
if (!APPS.includes(app) || !part) {
  console.error(`Usage: node scripts/release.mjs <${APPS.join('|')}> <patch|minor|major>`);
  process.exit(1);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (git('status', '--porcelain')) fail('The working tree has changes: commit or stash them first.');
if (git('branch', '--show-current') !== 'main') fail('Release from main.');
git('fetch', '--quiet', 'origin', 'main', '--tags');
if (git('rev-parse', 'HEAD') !== git('rev-parse', 'origin/main')) {
  fail('main is not origin/main: pull first.');
}

const manifestPath = `apps/${app}/package.json`;
const changelogPath = `apps/${app}/CHANGELOG.md`;
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const version = nextVersion(manifest.version, part);
const tag = tagOf(app, version);
if (git('tag', '--list', tag)) fail(`${tag} exists already.`);

// The release day as the shop and the portfolio count days.
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
writeFileSync(changelogPath, cutRelease(readFileSync(changelogPath, 'utf8'), version, day));
writeFileSync(manifestPath, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);

const branch = `release/${tag}`;
git('switch', '--quiet', '--create', branch);
git('add', manifestPath, changelogPath);
git('commit', '--quiet', '--message', `chore(release): ${app} v${version}`);
git('push', '--quiet', '--set-upstream', 'origin', branch);
console.log(`${app} ${manifest.version} → ${version} on ${branch}.`);
console.log(
  `Open its PR: https://github.com/aggiovato/q-barbaridad/compare/main...${branch}?expand=1`,
);
