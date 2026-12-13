/**
 * Normalizes text for deterministic, accent-insensitive, punctuation-tolerant
 * matching without mutating original domain display strings.
 *
 * Examples:
 * - " JAPAN " -> "japan"
 * - "Côte d'Ivoire" -> "cote d ivoire"
 * - "   " -> ""
 */
export function normalizeSearchText(raw: string): string {
  if (!raw) {
    return '';
  }

  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`\-_.,/()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeSearchText(raw: string): string[] {
  const normalized = normalizeSearchText(raw);
  if (!normalized) {
    return [];
  }
  return normalized.split(' ').filter((token) => token.length > 0);
}

/**
 * Conservative maximum edit distance for typo-tolerant matching:
 * - length < 4: 0 (disabled for short queries and ISO codes to prevent noise)
 * - length 4..6: 1 (e.g., "Jpan" -> "Japan", "Tokoy" -> "Tokyo")
 * - length >= 7: 2 (e.g., "Afganistan" -> "Afghanistan")
 */
export function getMaxFuzzyDistance(normalizedQueryLength: number): number {
  if (normalizedQueryLength < 4) {
    return 0;
  }
  if (normalizedQueryLength <= 6) {
    return 1;
  }
  return 2;
}

/**
 * Computes bounded optimal string alignment (Damerau-Levenshtein) distance
 * supporting single-character insertions, deletions, substitutions, and
 * adjacent transpositions. Returns `null` immediately when distance exceeds
 * `maxDistance`.
 */
export function boundedEditDistance(
  source: string,
  target: string,
  maxDistance: number,
): number | null {
  if (maxDistance <= 0) {
    return source === target ? 0 : null;
  }

  const lenA = source.length;
  const lenB = target.length;
  if (Math.abs(lenA - lenB) > maxDistance) {
    return null;
  }
  if (source === target) {
    return 0;
  }

  let prevPrevRow: number[] | null = null;
  let prevRow: number[] = Array.from({ length: lenB + 1 }, (_, j) => j);

  for (let i = 1; i <= lenA; i += 1) {
    const currRow: number[] = new Array<number>(lenB + 1);
    currRow[0] = i;
    let rowMin = i;

    for (let j = 1; j <= lenB; j += 1) {
      const cost = source.charCodeAt(i - 1) === target.charCodeAt(j - 1) ? 0 : 1;
      let val = Math.min(
        prevRow[j] + 1, // deletion
        currRow[j - 1] + 1, // insertion
        prevRow[j - 1] + cost, // substitution
      );

      if (
        prevPrevRow &&
        i > 1 &&
        j > 1 &&
        source.charCodeAt(i - 1) === target.charCodeAt(j - 2) &&
        source.charCodeAt(i - 2) === target.charCodeAt(j - 1)
      ) {
        val = Math.min(val, prevPrevRow[j - 2] + 1); // adjacent transposition
      }

      currRow[j] = val;
      if (val < rowMin) {
        rowMin = val;
      }
    }

    if (rowMin > maxDistance) {
      return null;
    }

    prevPrevRow = prevRow;
    prevRow = currRow;
  }

  const distance = prevRow[lenB];
  return distance <= maxDistance ? distance : null;
}
