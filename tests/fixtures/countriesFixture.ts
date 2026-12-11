import type { CountrySummary } from '@/features/countries/countryTypes';

export const COUNTRIES_FIXTURE: readonly CountrySummary[] = [
  {
    code: 'CIV',
    name: { common: "Côte d'Ivoire", official: "Republic of Côte d'Ivoire" },
    capitals: ['Yamoussoukro'],
    region: 'Africa',
    population: 28160542,
    flag: {
      url: 'https://flagcdn.com/w320/ci.png',
      svgUrl: 'https://flagcdn.com/ci.svg',
      alt: "Flag of Côte d'Ivoire",
    },
  },
  {
    code: 'DEU',
    name: { common: 'Germany', official: 'Federal Republic of Germany' },
    capitals: ['Berlin'],
    region: 'Europe',
    population: 83240525,
    flag: {
      url: 'https://flagcdn.com/w320/de.png',
      svgUrl: 'https://flagcdn.com/de.svg',
      alt: 'Flag of Germany',
    },
  },
  {
    code: 'FRA',
    name: { common: 'France', official: 'French Republic' },
    capitals: ['Paris'],
    region: 'Europe',
    population: 67391582,
    flag: {
      url: 'https://flagcdn.com/w320/fr.png',
      svgUrl: 'https://flagcdn.com/fr.svg',
      alt: 'Flag of France',
    },
  },
  {
    code: 'JPN',
    name: { common: 'Japan', official: 'State of Japan' },
    capitals: ['Tokyo'],
    region: 'Asia',
    population: 125836021,
    flag: {
      url: 'https://flagcdn.com/w320/jp.png',
      svgUrl: 'https://flagcdn.com/jp.svg',
      alt: 'Flag of Japan',
    },
  },
  {
    code: 'LKA',
    name: { common: 'Sri Lanka', official: 'Democratic Socialist Republic of Sri Lanka' },
    capitals: ['Sri Jayawardenepura Kotte', 'Colombo'],
    region: 'Asia',
    population: 21919000,
    flag: {
      url: 'https://flagcdn.com/w320/lk.png',
      svgUrl: 'https://flagcdn.com/lk.svg',
      alt: 'Flag of Sri Lanka',
    },
  },
  {
    code: 'THA',
    name: { common: 'Thailand', official: 'Kingdom of Thailand' },
    capitals: ['Bangkok'],
    region: 'Asia',
    population: 69799978,
    flag: {
      url: 'https://flagcdn.com/w320/th.png',
      svgUrl: 'https://flagcdn.com/th.svg',
      alt: 'Flag of Thailand',
    },
  },
  {
    code: 'ATA',
    name: { common: 'Antarctica', official: null },
    capitals: [],
    region: 'Antarctic',
    population: 0,
    flag: {
      url: 'https://flagcdn.com/w320/aq.png',
      svgUrl: 'https://flagcdn.com/aq.svg',
      alt: 'Flag of Antarctica',
    },
  },
];
