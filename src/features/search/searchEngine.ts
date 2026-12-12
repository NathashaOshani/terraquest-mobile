import type { CountrySummary } from '@/features/countries/countryTypes';
import { getCountryAliases } from '@/features/search/countryAliases';
import {
  boundedEditDistance,
  getMaxFuzzyDistance,
  normalizeSearchText,
  tokenizeSearchText,
} from '@/features/search/searchNormalization';
import type {
  CountrySearchResult,
  IndexedCountry,
  SearchMatchSource,
} from '@/features/search/searchTypes';

/**
 * Documented deterministic relevance scores:
 * 1000: Exact country common name or exact ISO alpha-3 code
 *  850: Country common name prefix
 *  750: Exact capital city
 *  650: Capital city prefix
 *  520: Country common name substring
 *  460: Capital city substring
 *  400: Official name match or multi-token match across fields
 *  300: Region match
 *  155 / 130: Controlled typo-tolerant match on country name (dist 1 / 2)
 *  115 /  90: Controlled typo-tolerant match on capital city (dist 1 / 2)
 */
export const SEARCH_SCORE = {
  EXACT_NAME: 1000,
  EXACT_CODE: 1000,
  EXACT_ALIAS: 920,
  NAME_PREFIX: 850,
  ALIAS_PREFIX: 800,
  EXACT_CAPITAL: 750,
  CAPITAL_PREFIX: 650,
  NAME_SUBSTRING: 520,
  ALIAS_SUBSTRING: 500,
  CAPITAL_SUBSTRING: 460,
  OFFICIAL_NAME: 410,
  MULTI_TOKEN: 400,
  REGION: 300,
  FUZZY_NAME_BASE: 180,
  FUZZY_CAPITAL_BASE: 140,
  FUZZY_PENALTY_PER_EDIT: 25,
} as const;

export function buildCountrySearchIndex(
  countries: readonly CountrySummary[],
): IndexedCountry[] {
  return countries.map((country) => {
    const normalizedName = normalizeSearchText(country.name.common);
    const nameTokens = tokenizeSearchText(country.name.common);
    const normalizedOfficial = country.name.official
      ? normalizeSearchText(country.name.official)
      : null;
    const normalizedAliases = Array.from(
      new Set(
        getCountryAliases(country.code)
          .map((alias) => normalizeSearchText(alias))
          .filter((alias) => alias.length > 0 && alias !== normalizedName),
      ),
    );
    const aliasTokens = normalizedAliases.flatMap((alias) => alias.split(' '));
    const normalizedCode = normalizeSearchText(country.code);
    const normalizedCapitals = country.capitals
      .map((capital) => normalizeSearchText(capital))
      .filter((capital) => capital.length > 0);
    const capitalTokens = normalizedCapitals.flatMap((capital) => capital.split(' '));
    const normalizedRegion = normalizeSearchText(country.region);

    const searchableTokens = Array.from(
      new Set([
        ...nameTokens,
        ...aliasTokens,
        ...capitalTokens,
        normalizedCode,
        normalizedRegion,
        ...(normalizedOfficial ? normalizedOfficial.split(' ') : []),
      ]),
    );

    return {
      country,
      normalizedName,
      nameTokens,
      normalizedOfficial,
      normalizedAliases,
      aliasTokens,
      normalizedCode,
      normalizedCapitals,
      capitalTokens,
      normalizedRegion,
      searchableTokens,
    };
  });
}

function compareAlphabetical(a: CountrySummary, b: CountrySummary): number {
  const byName = a.name.common.localeCompare(b.name.common, 'en', { sensitivity: 'base' });
  if (byName !== 0) {
    return byName;
  }
  return a.code.localeCompare(b.code);
}

function evaluateCountryMatch(
  item: IndexedCountry,
  normalizedQuery: string,
  queryTokens: readonly string[],
): CountrySearchResult | null {
  // 1. Exact country common name or exact ISO alpha-3 code
  if (item.normalizedName === normalizedQuery) {
    return { country: item.country, score: SEARCH_SCORE.EXACT_NAME, matchSource: 'exact_name' };
  }
  if (item.normalizedCode === normalizedQuery) {
    return {
      country: item.country,
      score: SEARCH_SCORE.EXACT_CODE,
      matchSource: 'exact_code',
      matchHint: `Code · ${item.country.code}`,
    };
  }

  // 1b. Exact curated country alias (ranks below exact canonical name / ISO code)
  if (item.normalizedAliases.some((alias) => alias === normalizedQuery)) {
    return {
      country: item.country,
      score: SEARCH_SCORE.EXACT_ALIAS,
      matchSource: 'exact_alias',
    };
  }

  // 2. Country common name prefix
  if (item.normalizedName.startsWith(normalizedQuery)) {
    return { country: item.country, score: SEARCH_SCORE.NAME_PREFIX, matchSource: 'name_prefix' };
  }

  // 2b. Country alias prefix
  if (item.normalizedAliases.some((alias) => alias.startsWith(normalizedQuery))) {
    return {
      country: item.country,
      score: SEARCH_SCORE.ALIAS_PREFIX,
      matchSource: 'alias_prefix',
    };
  }

  // 3. Exact capital city
  const exactCapIndex = item.normalizedCapitals.findIndex((cap) => cap === normalizedQuery);
  if (exactCapIndex >= 0) {
    return {
      country: item.country,
      score: SEARCH_SCORE.EXACT_CAPITAL,
      matchSource: 'exact_capital',
      matchHint: `Capital · ${item.country.capitals[exactCapIndex]}`,
    };
  }

  // 4. Capital city prefix
  const prefixCapIndex = item.normalizedCapitals.findIndex((cap) =>
    cap.startsWith(normalizedQuery),
  );
  if (prefixCapIndex >= 0) {
    return {
      country: item.country,
      score: SEARCH_SCORE.CAPITAL_PREFIX,
      matchSource: 'capital_prefix',
      matchHint: `Capital · ${item.country.capitals[prefixCapIndex]}`,
    };
  }

  // 5. Country name, alias, or capital substring
  if (item.normalizedName.includes(normalizedQuery)) {
    return {
      country: item.country,
      score: SEARCH_SCORE.NAME_SUBSTRING,
      matchSource: 'name_substring',
    };
  }

  if (item.normalizedAliases.some((alias) => alias.includes(normalizedQuery))) {
    return {
      country: item.country,
      score: SEARCH_SCORE.ALIAS_SUBSTRING,
      matchSource: 'alias_substring',
    };
  }

  const subCapIndex = item.normalizedCapitals.findIndex((cap) => cap.includes(normalizedQuery));
  if (subCapIndex >= 0) {
    return {
      country: item.country,
      score: SEARCH_SCORE.CAPITAL_SUBSTRING,
      matchSource: 'capital_substring',
      matchHint: `Capital · ${item.country.capitals[subCapIndex]}`,
    };
  }

  // 6. Official name or multi-token match across searchable fields
  if (item.normalizedOfficial && item.normalizedOfficial.includes(normalizedQuery)) {
    return {
      country: item.country,
      score: SEARCH_SCORE.OFFICIAL_NAME,
      matchSource: 'official_name',
    };
  }

  if (queryTokens.length > 1) {
    const allTokensMatch = queryTokens.every((qToken) =>
      item.searchableTokens.some(
        (fieldToken) => fieldToken === qToken || fieldToken.startsWith(qToken),
      ),
    );
    if (allTokensMatch) {
      return {
        country: item.country,
        score: SEARCH_SCORE.MULTI_TOKEN,
        matchSource: 'multi_token',
      };
    }
  }

  // 7. Region match
  if (
    item.normalizedRegion === normalizedQuery ||
    (normalizedQuery.length >= 3 && item.normalizedRegion.startsWith(normalizedQuery))
  ) {
    return {
      country: item.country,
      score: SEARCH_SCORE.REGION,
      matchSource: 'region',
      matchHint: `Region · ${item.country.region}`,
    };
  }

  // 8. Controlled typo-tolerant match (never applied to ISO codes or queries < 4 chars)
  const maxDistance = getMaxFuzzyDistance(normalizedQuery.length);
  if (maxDistance > 0) {
    let bestFuzzyScore = 0;
    let bestSource: SearchMatchSource | null = null;
    let bestHint: string | undefined;

    const fullNameDist = boundedEditDistance(normalizedQuery, item.normalizedName, maxDistance);
    if (fullNameDist !== null) {
      const score = SEARCH_SCORE.FUZZY_NAME_BASE - fullNameDist * SEARCH_SCORE.FUZZY_PENALTY_PER_EDIT;
      if (score > bestFuzzyScore) {
        bestFuzzyScore = score;
        bestSource = 'fuzzy_name';
        bestHint = 'Closest match';
      }
    }

    if (queryTokens.length === 1) {
      for (const word of item.nameTokens) {
        const wordDist = boundedEditDistance(normalizedQuery, word, maxDistance);
        if (wordDist !== null) {
          const score =
            SEARCH_SCORE.FUZZY_NAME_BASE - 5 - wordDist * SEARCH_SCORE.FUZZY_PENALTY_PER_EDIT;
          if (score > bestFuzzyScore) {
            bestFuzzyScore = score;
            bestSource = 'fuzzy_name';
            bestHint = 'Closest match';
          }
        }
      }
    }

    for (let idx = 0; idx < item.normalizedCapitals.length; idx += 1) {
      const cap = item.normalizedCapitals[idx];
      const capDist = boundedEditDistance(normalizedQuery, cap, maxDistance);
      if (capDist !== null) {
        const score =
          SEARCH_SCORE.FUZZY_CAPITAL_BASE - capDist * SEARCH_SCORE.FUZZY_PENALTY_PER_EDIT;
        if (score > bestFuzzyScore) {
          bestFuzzyScore = score;
          bestSource = 'fuzzy_capital';
          bestHint = `Capital · ${item.country.capitals[idx]}`;
        }
      }
    }

    if (bestSource && bestFuzzyScore > 0) {
      return {
        country: item.country,
        score: bestFuzzyScore,
        matchSource: bestSource,
        matchHint: bestHint,
      };
    }
  }

  return null;
}

/**
 * Searches the pre-indexed country catalog and returns deterministically ranked
 * matches. When query is empty/whitespace, preserves alphabetical catalog order.
 */
export function searchIndexedCountries(
  index: readonly IndexedCountry[],
  rawQuery: string,
): CountrySearchResult[] {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) {
    return index.map((item) => ({
      country: item.country,
      score: 0,
      matchSource: 'none',
    }));
  }

  const queryTokens = tokenizeSearchText(normalizedQuery);
  const matches: CountrySearchResult[] = [];

  for (const item of index) {
    const match = evaluateCountryMatch(item, normalizedQuery, queryTokens);
    if (match) {
      matches.push(match);
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return compareAlphabetical(a.country, b.country);
  });

  return matches;
}
