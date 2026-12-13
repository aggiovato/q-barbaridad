/**
 * App releases: each deployable app (the store, the ERP) has its own SemVer in its package.json,
 * its own CHANGELOG.md and tags `<app>-vX.Y.Z`. Pure functions here; `release.mjs` prepares a
 * release PR with them and `release-facts.mjs` reads a merged one in CI.
 */

/** The apps that are released, by their folder under apps/. */
export const APPS = ['store', 'erp'];

const PARTS = ['patch', 'minor', 'major'];
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

/** The version after `version` for a `patch`, `minor` or `major` release. */
export function nextVersion(version, part) {
  const match = SEMVER.exec(version);
  if (!match) throw new Error(`Not a stable version: ${version}`);
  if (!PARTS.includes(part)) throw new Error(`Release part: ${PARTS.join(', ')}, not ${part}`);
  const [major, minor, patch] = match.slice(1).map(Number);
  if (part === 'major') return `${major + 1}.0.0`;
  if (part === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

/** The tag of an app's version. */
export const tagOf = (app, version) => `${app}-v${version}`;

const UNRELEASED = '## [Unreleased]';

/** The text of a `## [...]` section, without its heading; undefined when there is none. */
function section(changelog, heading) {
  const start = changelog.indexOf(heading);
  if (start === -1) return undefined;
  const body = changelog.slice(start + heading.length);
  const end = body.search(/^## \[/m);
  return (end === -1 ? body : body.slice(0, end)).trim();
}

/**
 * The changelog with «Unreleased» turned into the version, dated, and a new empty «Unreleased»
 * above it. Refused when there is nothing to release.
 */
export function cutRelease(changelog, version, day) {
  const notes = section(changelog, UNRELEASED);
  if (notes === undefined) throw new Error(`No "${UNRELEASED}" section in the changelog`);
  if (!notes) throw new Error('Nothing under «Unreleased»: no release without notes');
  if (changelog.includes(`## [${version}]`))
    throw new Error(`${version} is already in the changelog`);
  return changelog.replace(UNRELEASED, `${UNRELEASED}\n\n## [${version}] - ${day}`);
}

/** A released version's notes, as the GitHub release shows them. */
export function releaseNotes(changelog, version) {
  const heading = changelog.match(
    new RegExp(`^## \\[${version.replaceAll('.', '\\.')}\\][^\\n]*`, 'm'),
  );
  const notes = heading && section(changelog, heading[0]);
  if (!notes) throw new Error(`No notes for ${version} in the changelog`);
  return notes;
}
