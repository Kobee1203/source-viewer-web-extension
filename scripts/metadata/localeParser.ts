import fs from 'node:fs';
import path from 'node:path';
import { SRC_LOCALES_DIR } from './config';

function unquoteYamlScalar(rawValue: string): string {
  const trimmed = rawValue.trim();

  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }

  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }

  return trimmed;
}

/**
 * Parses top-level single-line scalar entries from a locale YAML file.
 * Skips blank lines, comments, and indented lines (such as plural sub-keys).
 */
export function parseLocaleYaml(content: string): Record<string, string> {
  const result: Record<string, string> = {};

  for (const line of content.split(/\r?\n/)) {
    if (!line || /^\s/.test(line) || line.startsWith('#')) {
      continue;
    }

    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    if (!key || rawValue === undefined || rawValue.trim() === '') {
      continue;
    }

    result[key] = unquoteYamlScalar(rawValue);
  }

  return result;
}

export function readLocaleStrings(locale: string, localesDir: string = SRC_LOCALES_DIR): Record<string, string> {
  const ymlPath = path.join(localesDir, `${locale}.yml`);
  if (!fs.existsSync(ymlPath)) {
    return {};
  }

  return parseLocaleYaml(fs.readFileSync(ymlPath, 'utf-8'));
}
