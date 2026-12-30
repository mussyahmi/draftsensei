import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseChangelog } from '../lib/changelog';

const md = `# Changelog

Intro paragraph that is not a release.

## Unreleased

### New
- Not shipped yet.

## [0.2.0] - 2026-11-02

### New
- Item icons from the \`official\` data.
- A bullet that runs on
  to a second line.

### Fixes
- Picked heroes are no longer suggested.

## [0.1.0] - 2026-10-31

### New
- First version.
`;

test('released versions come out newest first, with dates and sections', () => {
  expect(parseChangelog(md)).toEqual([
    {
      version: '0.2.0',
      date: '2026-11-02',
      sections: [
        {
          heading: 'New',
          items: ['Item icons from the official data.', 'A bullet that runs on to a second line.'],
        },
        { heading: 'Fixes', items: ['Picked heroes are no longer suggested.'] },
      ],
    },
    { version: '0.1.0', date: '2026-10-31', sections: [{ heading: 'New', items: ['First version.'] }] },
  ]);
});

test('unreleased work stays out of what players see', () => {
  expect(parseChangelog(md).map((r) => r.version)).not.toContain('Unreleased');
});

test('the real changelog parses into at least one release', () => {
  const real = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  expect(parseChangelog(real).length).toBeGreaterThan(0);
});

// The same rules as KiraPoket and MariSolat: one entry per day, New then
// Fixes, 1 to 8 lines.
test('the real changelog follows the entry rules', () => {
  const real = parseChangelog(readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8'));
  const dates = real.map((r) => r.date);
  expect(new Set(dates).size).toBe(dates.length);
  for (const r of real) {
    const headings = r.sections.map((s) => s.heading);
    expect(['New,Fixes', 'New', 'Fixes']).toContain(headings.join(','));
    const lines = r.sections.reduce((n, s) => n + s.items.length, 0);
    expect(lines, r.version).toBeGreaterThanOrEqual(1);
    expect(lines, r.version).toBeLessThanOrEqual(8);
  }
});
