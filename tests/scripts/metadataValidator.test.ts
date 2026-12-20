import { MAX_CHROME_NAME_LENGTH, MAX_FIREFOX_NAME_LENGTH, MAX_SUMMARY_LENGTH } from '@@/scripts/metadata/config';
import { parseLocaleYaml } from '@@/scripts/metadata/localeParser';
import { validateAllMetadata, validateLocaleMetadata } from '@@/scripts/metadata/validator';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const tempDirs: string[] = [];

function createTempFixture(
  localeContent: string,
  summary = 'Valid summary',
  description = '• Item 1\n• Item 2',
): {
  storeMetadataDir: string;
  srcLocalesDir: string;
} {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sv-metadata-test-'));
  tempDirs.push(root);

  const srcLocalesDir = path.join(root, 'locales');
  const storeMetadataDir = path.join(root, 'metadata');
  const localeMetadataDir = path.join(storeMetadataDir, 'en');

  fs.mkdirSync(srcLocalesDir, { recursive: true });
  fs.mkdirSync(localeMetadataDir, { recursive: true });

  fs.writeFileSync(path.join(srcLocalesDir, 'en.yml'), localeContent, 'utf-8');
  fs.writeFileSync(path.join(localeMetadataDir, 'summary.txt'), `${summary}\n`, 'utf-8');
  fs.writeFileSync(path.join(localeMetadataDir, 'description.md'), `${description}\n`, 'utf-8');

  return { storeMetadataDir, srcLocalesDir };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('parseLocaleYaml', () => {
  it('parses single-quoted, double-quoted, and unquoted top-level scalars', () => {
    const yaml = [
      '# Comment line',
      '',
      "single: 'Hello ''world'''",
      'double: "Say \\"hi\\"\\\\ok"',
      'plain: Simple value',
      'searchResults:',
      "  0: '0 results'",
      "  1: '1 result'",
      "  n: '$1 results'",
      'afterPlural: Still parsed',
    ].join('\n');

    expect(parseLocaleYaml(yaml)).toEqual({
      single: "Hello 'world'",
      double: 'Say "hi"\\ok',
      plain: 'Simple value',
      afterPlural: 'Still parsed',
    });
  });

  it('ignores blank values and handles CRLF line endings', () => {
    const yaml = "empty:\r\nspaces:   \r\nvalid: 'OK'\r\n";

    expect(parseLocaleYaml(yaml)).toEqual({
      valid: 'OK',
    });
  });
});

describe('validateAllMetadata (repository)', () => {
  it('passes for all 9 supported locales within store limits', () => {
    const report = validateAllMetadata();

    expect(report.valid).toBe(true);
    expect(report.referenceBullets).toBe(14);
    expect(report.results).toHaveLength(9);

    for (const result of report.results) {
      expect(result.valid).toBe(true);
      expect(result.issues).toEqual([]);
      expect(result.extNameLength).toBeGreaterThan(0);
      expect(result.extNameLength).toBeLessThanOrEqual(MAX_CHROME_NAME_LENGTH);
      expect(result.extNameFirefoxLength).toBeGreaterThan(0);
      expect(result.extNameFirefoxLength).toBeLessThanOrEqual(MAX_FIREFOX_NAME_LENGTH);
      expect(result.extDescriptionLength).toBeGreaterThan(0);
      expect(result.extDescriptionLength).toBeLessThanOrEqual(MAX_SUMMARY_LENGTH);
      expect(result.summaryLength).toBeGreaterThan(0);
      expect(result.summaryLength).toBeLessThanOrEqual(MAX_SUMMARY_LENGTH);
      expect(result.bulletCount).toBe(14);
    }
  });
});

describe('validateLocaleMetadata (manifest constraints)', () => {
  it('reports an error when extName exceeds 75 characters', () => {
    const longName = 'A'.repeat(MAX_CHROME_NAME_LENGTH + 1);
    const fixture = createTempFixture(
      `extName: '${longName}'\nextNameFirefox: 'Short name'\nextDescription: 'Short description'\n`,
    );

    const result = validateLocaleMetadata('en', 2, fixture);

    expect(result.valid).toBe(false);
    expect(result.extNameLength).toBe(MAX_CHROME_NAME_LENGTH + 1);
    expect(result.issues).toEqual([
      {
        locale: 'en',
        file: 'locale.yml',
        level: 'error',
        message: `extName exceeds limit (${MAX_CHROME_NAME_LENGTH + 1}/${MAX_CHROME_NAME_LENGTH} characters): "${longName}"`,
      },
    ]);
  });

  it('reports an error when extNameFirefox exceeds 45 characters', () => {
    const longFirefoxName = 'B'.repeat(MAX_FIREFOX_NAME_LENGTH + 1);
    const fixture = createTempFixture(
      `extName: 'Valid Chrome name'\nextNameFirefox: '${longFirefoxName}'\nextDescription: 'Short description'\n`,
    );

    const result = validateLocaleMetadata('en', 2, fixture);

    expect(result.valid).toBe(false);
    expect(result.extNameFirefoxLength).toBe(MAX_FIREFOX_NAME_LENGTH + 1);
    expect(result.issues).toEqual([
      {
        locale: 'en',
        file: 'locale.yml',
        level: 'error',
        message: `extNameFirefox exceeds limit (${MAX_FIREFOX_NAME_LENGTH + 1}/${MAX_FIREFOX_NAME_LENGTH} characters): "${longFirefoxName}"`,
      },
    ]);
  });

  it('reports an error when extDescription exceeds 132 characters', () => {
    const longDesc = 'C'.repeat(MAX_SUMMARY_LENGTH + 1);
    const fixture = createTempFixture(
      `extName: 'Valid Chrome name'\nextNameFirefox: 'Valid FF name'\nextDescription: '${longDesc}'\n`,
    );

    const result = validateLocaleMetadata('en', 2, fixture);

    expect(result.valid).toBe(false);
    expect(result.extDescriptionLength).toBe(MAX_SUMMARY_LENGTH + 1);
    expect(result.issues).toEqual([
      {
        locale: 'en',
        file: 'locale.yml',
        level: 'error',
        message: `extDescription exceeds limit (${MAX_SUMMARY_LENGTH + 1}/${MAX_SUMMARY_LENGTH} characters): "${longDesc}"`,
      },
    ]);
  });

  it('reports errors for missing manifest keys', () => {
    const fixture = createTempFixture("actionTitle: 'View page source code'\n");

    const result = validateLocaleMetadata('en', 2, fixture);

    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(3);
    expect(result.issues.map((i) => i.file)).toEqual(['locale.yml', 'locale.yml', 'locale.yml']);
    expect(result.issues.map((i) => i.message)).toEqual([
      'extName is missing or empty in en.yml',
      'extNameFirefox is missing or empty in en.yml',
      'extDescription is missing or empty in en.yml',
    ]);
  });
});
