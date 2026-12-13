import { describe, expect, it } from 'vitest';
import { cutRelease, nextVersion, releaseNotes, tagOf } from './releases.mjs';

const CHANGELOG = `# Changelog

## [Unreleased]

### Added

- Photos.

## [0.1.0] - 2026-12-14

### Added

- The first release.
`;

describe('app releases', () => {
  it('count up by the part released', () => {
    expect(nextVersion('0.0.0', 'minor')).toBe('0.1.0');
    expect(nextVersion('0.1.0', 'patch')).toBe('0.1.1');
    expect(nextVersion('0.9.3', 'major')).toBe('1.0.0');
    expect(() => nextVersion('0.1.0', 'huge')).toThrow();
    expect(() => nextVersion('0.1.0-beta', 'patch')).toThrow();
    expect(tagOf('store', '0.1.0')).toBe('store-v0.1.0');
  });

  it('turn «Unreleased» into the version, dated, with a new empty one above', () => {
    const cut = cutRelease(CHANGELOG, '0.2.0', '2026-12-20');
    expect(cut).toContain('## [Unreleased]\n\n## [0.2.0] - 2026-12-20\n\n### Added\n\n- Photos.');
    expect(releaseNotes(cut, '0.2.0')).toBe('### Added\n\n- Photos.');
    expect(releaseNotes(cut, '0.1.0')).toBe('### Added\n\n- The first release.');
  });

  it('refuse a release with nothing to say, or one already made', () => {
    expect(() =>
      cutRelease('# Changelog\n\n## [Unreleased]\n\n## [0.1.0] - x\n', '0.2.0', 'd'),
    ).toThrow(/Nothing under/);
    expect(() => cutRelease(CHANGELOG, '0.1.0', 'd')).toThrow(/already/);
    expect(() => releaseNotes(CHANGELOG, '9.9.9')).toThrow();
  });
});
