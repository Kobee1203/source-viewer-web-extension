import fs from 'node:fs';
import path from 'node:path';
import {
  MAX_CHROME_NAME_LENGTH,
  MAX_FIREFOX_NAME_LENGTH,
  MAX_SUMMARY_LENGTH,
  REFERENCE_LOCALE,
  SRC_LOCALES_DIR,
  STORE_METADATA_DIR,
} from './config';
import { readLocaleStrings } from './localeParser';
import type { LocaleValidationResult, ValidationIssue, ValidationOptions, ValidationReport } from './types';

interface ManifestKeyConstraint {
  key: 'extName' | 'extNameFirefox' | 'extDescription';
  maxLength: number;
}

const MANIFEST_KEY_CONSTRAINTS: readonly ManifestKeyConstraint[] = [
  { key: 'extName', maxLength: MAX_CHROME_NAME_LENGTH },
  { key: 'extNameFirefox', maxLength: MAX_FIREFOX_NAME_LENGTH },
  { key: 'extDescription', maxLength: MAX_SUMMARY_LENGTH },
];

export function getAvailableLocales(localesDir: string = SRC_LOCALES_DIR): string[] {
  if (!fs.existsSync(localesDir)) {
    return [REFERENCE_LOCALE];
  }
  return fs
    .readdirSync(localesDir)
    .filter((file) => file.endsWith('.yml'))
    .map((file) => file.replace(/\.yml$/, ''))
    .sort();
}

export function countBulletPoints(markdown: string): number {
  return markdown.split('\n').filter((line) => {
    const trimmed = line.trim();
    return trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ');
  }).length;
}

function validateLocaleManifestKeys(
  locale: string,
  srcLocalesDir: string,
  issues: ValidationIssue[],
): { extNameLength: number; extNameFirefoxLength: number; extDescriptionLength: number } {
  const ymlPath = path.join(srcLocalesDir, `${locale}.yml`);
  if (!fs.existsSync(ymlPath)) {
    issues.push({
      locale,
      file: 'locale.yml',
      message: `Locale file missing: ${locale}.yml`,
      level: 'error',
    });
    return {
      extNameLength: 0,
      extNameFirefoxLength: 0,
      extDescriptionLength: 0,
    };
  }

  const strings = readLocaleStrings(locale, srcLocalesDir);
  const lengths = {
    extName: 0,
    extNameFirefox: 0,
    extDescription: 0,
  };

  for (const { key, maxLength } of MANIFEST_KEY_CONSTRAINTS) {
    const value = strings[key]?.trim() ?? '';
    lengths[key] = value.length;

    if (value.length === 0) {
      issues.push({
        locale,
        file: 'locale.yml',
        message: `${key} is missing or empty in ${locale}.yml`,
        level: 'error',
      });
    } else if (value.length > maxLength) {
      issues.push({
        locale,
        file: 'locale.yml',
        message: `${key} exceeds limit (${value.length}/${maxLength} characters): "${value}"`,
        level: 'error',
      });
    }
  }

  return {
    extNameLength: lengths.extName,
    extNameFirefoxLength: lengths.extNameFirefox,
    extDescriptionLength: lengths.extDescription,
  };
}

export function validateLocaleMetadata(
  locale: string,
  expectedBullets?: number,
  options: ValidationOptions = {},
): LocaleValidationResult {
  const storeMetadataDir = options.storeMetadataDir ?? STORE_METADATA_DIR;
  const srcLocalesDir = options.srcLocalesDir ?? SRC_LOCALES_DIR;
  const issues: ValidationIssue[] = [];

  const manifestLengths = validateLocaleManifestKeys(locale, srcLocalesDir, issues);

  const localeDir = path.join(storeMetadataDir, locale);
  const summaryPath = path.join(localeDir, 'summary.txt');
  const descriptionPath = path.join(localeDir, 'description.md');

  if (!fs.existsSync(localeDir)) {
    issues.push({
      locale,
      file: 'directory',
      message: `Metadata directory missing: store/metadata/${locale}/`,
      level: 'error',
    });
    return {
      locale,
      valid: false,
      summaryLength: 0,
      bulletCount: 0,
      ...manifestLengths,
      issues,
    };
  }

  let summaryLength = 0;
  if (!fs.existsSync(summaryPath)) {
    issues.push({
      locale,
      file: 'summary.txt',
      message: 'summary.txt is missing',
      level: 'error',
    });
  } else {
    const summary = fs.readFileSync(summaryPath, 'utf-8').trim();
    summaryLength = summary.length;
    if (summaryLength === 0) {
      issues.push({
        locale,
        file: 'summary.txt',
        message: 'summary.txt is empty',
        level: 'error',
      });
    } else if (summaryLength > MAX_SUMMARY_LENGTH) {
      issues.push({
        locale,
        file: 'summary.txt',
        message: `summary.txt exceeds limit (${summaryLength}/${MAX_SUMMARY_LENGTH} characters): "${summary}"`,
        level: 'error',
      });
    }
  }

  let bulletCount = 0;
  if (!fs.existsSync(descriptionPath)) {
    issues.push({
      locale,
      file: 'description.md',
      message: 'description.md is missing',
      level: 'error',
    });
  } else {
    const description = fs.readFileSync(descriptionPath, 'utf-8').trim();
    if (description.length === 0) {
      issues.push({
        locale,
        file: 'description.md',
        message: 'description.md is empty',
        level: 'error',
      });
    } else {
      bulletCount = countBulletPoints(description);
      if (expectedBullets !== undefined && bulletCount !== expectedBullets) {
        issues.push({
          locale,
          file: 'description.md',
          message: `Bullet count mismatch: found ${bulletCount}, expected ${expectedBullets} (reference)`,
          level: 'warning',
        });
      }
    }
  }

  const hasErrors = issues.some((issue) => issue.level === 'error');

  return {
    locale,
    valid: !hasErrors,
    summaryLength,
    bulletCount,
    ...manifestLengths,
    issues,
  };
}

export function validateAllMetadata(options: ValidationOptions = {}): ValidationReport {
  const storeMetadataDir = options.storeMetadataDir ?? STORE_METADATA_DIR;
  const srcLocalesDir = options.srcLocalesDir ?? SRC_LOCALES_DIR;
  const locales = getAvailableLocales(srcLocalesDir);
  const refDir = path.join(storeMetadataDir, REFERENCE_LOCALE);
  const refDescPath = path.join(refDir, 'description.md');

  let referenceBullets = 0;
  if (fs.existsSync(refDescPath)) {
    referenceBullets = countBulletPoints(fs.readFileSync(refDescPath, 'utf-8'));
  }

  const results = locales.map((locale) => validateLocaleMetadata(locale, referenceBullets, options));
  const valid = results.every((r) => r.valid);

  return {
    valid,
    referenceBullets,
    results,
  };
}
