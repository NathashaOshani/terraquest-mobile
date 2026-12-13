import type { CountryCode } from '@/features/favourites/favouritesTypes';
import type {
  DestinationMediaEntry,
  DestinationPhoto,
  EditorialMediaKey,
} from '@/features/media/destinationMediaTypes';

/**
 * Verified local Wikimedia Commons photography for Welcome and Onboarding.
 * Full attribution and license links are documented in docs/IMAGE_CREDITS.md.
 */
export const EDITORIAL_MEDIA_REGISTRY: Record<EditorialMediaKey, DestinationPhoto> = {
  welcome: {
    id: 'welcome',
    source: require('../../../assets/travel/welcome.jpg'),
    location: 'Swiss Alps panorama, Switzerland',
    caption: 'Swiss Alps panorama, Switzerland',
    alt: 'Photograph of Swiss Alps panorama, Switzerland',
    attribution: {
      creator: 'OlhaSolodenko',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Riffelsee_with_Matterhorn_behind.jpg',
      fileTitle: 'File:Riffelsee with Matterhorn behind.jpg',
    },
  },
  onboarding_discover: {
    id: 'onboarding_discover',
    source: require('../../../assets/travel/onboarding_discover.jpg'),
    location: 'Santorini caldera, Greece',
    caption: 'Santorini caldera, Greece',
    alt: 'Photograph of Santorini caldera, Greece',
    attribution: {
      creator: 'Tango7174',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Santorini_Oia4_tango7174.jpg',
      fileTitle: 'File:Santorini Oia4 tango7174.jpg',
    },
  },
  onboarding_search: {
    id: 'onboarding_search',
    source: require('../../../assets/travel/onboarding_search.jpg'),
    location: 'Kyoto historic streets, Japan',
    caption: 'Kyoto historic streets, Japan',
    alt: 'Photograph of Kyoto historic streets, Japan',
    attribution: {
      creator: 'Basile Morin',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg',
      fileTitle: 'File:Yasaka-dori early morning with street lanterns and the Tower of Yasaka (Hokan-ji Temple), Kyoto, Japan.jpg',
    },
  },
  onboarding_favourites: {
    id: 'onboarding_favourites',
    source: require('../../../assets/travel/onboarding_favourites.jpg'),
    location: 'Positano, Amalfi Coast, Italy',
    caption: 'Positano, Amalfi Coast, Italy',
    alt: 'Photograph of Positano, Amalfi Coast, Italy',
    attribution: {
      creator: 'Glen MacLarty',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Positano-Amalfi_Coast-Italy.jpg',
      fileTitle: 'File:Positano-Amalfi Coast-Italy.jpg',
    },
  },
};

/**
 * Curated, geographically verified destination photography keyed by ISO alpha-3 code.
 * Kept strictly separate from CountrySummary / CountryDetails API domain models.
 */
export const DESTINATION_MEDIA_REGISTRY: Partial<Record<CountryCode, DestinationMediaEntry>> = {
  LKA: {
    code: 'LKA',
    hero: {
      id: 'lka-hero',
      source: require('../../../assets/travel/lka.jpg'),
      location: 'Sigiriya Rock Fortress, Sri Lanka',
      caption: 'Sigiriya Rock Fortress, Sri Lanka',
      alt: 'Scenic photograph of Sigiriya Rock Fortress, Sri Lanka',
      attribution: {
        creator: 'Bernard Gagnon',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sigiriya_02.jpg',
        fileTitle: 'File:Sigiriya 02.jpg',
      },
    },
    gallery: [],
  },
  JPN: {
    code: 'JPN',
    hero: {
      id: 'jpn-hero',
      source: require('../../../assets/travel/jpn.jpg'),
      location: 'Mount Fuji and Chureito Pagoda, Japan',
      caption: 'Mount Fuji and Chureito Pagoda, Japan',
      alt: 'Scenic photograph of Mount Fuji and Chureito Pagoda, Japan',
      attribution: {
        creator: 'Manishprabhune',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chureito_Pagoda_and_Mount_Fuji.jpg',
        fileTitle: 'File:Chureito Pagoda and Mount Fuji.jpg',
      },
    },
    gallery: [],
  },
  FRA: {
    code: 'FRA',
    hero: {
      id: 'fra-hero',
      source: require('../../../assets/travel/fra.jpg'),
      location: 'Eiffel Tower and Seine, Paris, France',
      caption: 'Eiffel Tower and Seine, Paris, France',
      alt: 'Scenic photograph of Eiffel Tower and Seine, Paris, France',
      attribution: {
        creator: 'Getfunky Paris',
        license: 'CC BY 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Eiffel_Tower_and_Pont_Alexandre_III_at_night.jpg',
        fileTitle: 'File:Eiffel Tower and Pont Alexandre III at night.jpg',
      },
    },
    gallery: [],
  },
  CHE: {
    code: 'CHE',
    hero: {
      id: 'che-hero',
      source: require('../../../assets/travel/che.jpg'),
      location: 'Zermatt and Matterhorn, Switzerland',
      caption: 'Zermatt and Matterhorn, Switzerland',
      alt: 'Scenic photograph of Zermatt and Matterhorn, Switzerland',
      attribution: {
        creator: 'Marcel Wiesweg',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'http://creativecommons.org/licenses/by-sa/3.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Matterhorn-EastAndNorthside-viewedFromZermatt_landscapeformat.jpg',
        fileTitle: 'File:Matterhorn-EastAndNorthside-viewedFromZermatt landscapeformat.jpg',
      },
    },
    gallery: [],
  },
  ITA: {
    code: 'ITA',
    hero: {
      id: 'ita-hero',
      source: require('../../../assets/travel/ita.jpg'),
      location: 'Grand Canal, Venice, Italy',
      caption: 'Grand Canal, Venice, Italy',
      alt: 'Scenic photograph of Grand Canal, Venice, Italy',
      attribution: {
        creator: 'kallerna',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Venice_Ponte_dell%27Accademia_Grand_Canal_santa_Maria_della_Salute_2.jpg',
        fileTitle: 'File:Venice Ponte dell\'Accademia Grand Canal santa Maria della Salute 2.jpg',
      },
    },
    gallery: [],
  },
  AUS: {
    code: 'AUS',
    hero: {
      id: 'aus-hero',
      source: require('../../../assets/travel/aus.jpg'),
      location: 'Sydney Opera House, Australia',
      caption: 'Sydney Opera House, Australia',
      alt: 'Scenic photograph of Sydney Opera House, Australia',
      attribution: {
        creator: 'Danijel James',
        license: 'CC BY 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sydney_Opera_House_Sunset_-_panoramio.jpg',
        fileTitle: 'File:Sydney Opera House Sunset - panoramio.jpg',
      },
    },
    gallery: [],
  },
  EGY: {
    code: 'EGY',
    hero: {
      id: 'egy-hero',
      source: require('../../../assets/travel/egy.jpg'),
      location: 'Great Pyramids of Giza, Egypt',
      caption: 'Great Pyramids of Giza, Egypt',
      alt: 'Scenic photograph of Great Pyramids of Giza, Egypt',
      attribution: {
        creator: 'Ricardo Liberato',
        license: 'CC BY-SA 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:All_Gizah_Pyramids.jpg',
        fileTitle: 'File:All Gizah Pyramids.jpg',
      },
    },
    gallery: [],
  },
  GRC: {
    code: 'GRC',
    hero: {
      id: 'grc-hero',
      source: require('../../../assets/travel/grc.jpg'),
      location: 'Acropolis of Athens, Greece',
      caption: 'Acropolis of Athens, Greece',
      alt: 'Scenic photograph of Acropolis of Athens, Greece',
      attribution: {
        creator: 'A.Savin',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Attica_06-13_Athens_50_View_from_Philopappos_-_Acropolis_Hill.jpg',
        fileTitle: 'File:Attica 06-13 Athens 50 View from Philopappos - Acropolis Hill.jpg',
      },
    },
    gallery: [],
  },
  PER: {
    code: 'PER',
    hero: {
      id: 'per-hero',
      source: require('../../../assets/travel/per.jpg'),
      location: 'Machu Picchu, Peru',
      caption: 'Machu Picchu, Peru',
      alt: 'Scenic photograph of Machu Picchu, Peru',
      attribution: {
        creator: 'Stig Nygaard',
        license: 'CC BY 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Peru_2011._-_panoramio.jpg',
        fileTitle: 'File:Machu Picchu, Peru 2011. - panoramio.jpg',
      },
    },
    gallery: [],
  },
  CAN: {
    code: 'CAN',
    hero: {
      id: 'can-hero',
      source: require('../../../assets/travel/can.jpg'),
      location: 'Moraine Lake, Banff National Park, Canada',
      caption: 'Moraine Lake, Banff National Park, Canada',
      alt: 'Scenic photograph of Moraine Lake, Banff National Park, Canada',
      attribution: {
        creator: 'Gorgo',
        license: 'Public domain',
        licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Moraine_Lake_17092005.jpg',
        fileTitle: 'File:Moraine Lake 17092005.jpg',
      },
    },
    gallery: [],
  },
  NZL: {
    code: 'NZL',
    hero: {
      id: 'nzl-hero',
      source: require('../../../assets/travel/nzl.jpg'),
      location: 'Milford Sound, New Zealand',
      caption: 'Milford Sound, New Zealand',
      alt: 'Scenic photograph of Milford Sound, New Zealand',
      attribution: {
        creator: 'MurielBendel',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Milford_Sound_Mitre_Peak_Cabbage_tree_Toetoe.JPG',
        fileTitle: 'File:Milford Sound Mitre Peak Cabbage tree Toetoe.JPG',
      },
    },
    gallery: [],
  },
  ISL: {
    code: 'ISL',
    hero: {
      id: 'isl-hero',
      source: require('../../../assets/travel/isl.jpg'),
      location: 'Kirkjufell, Iceland',
      caption: 'Kirkjufell, Iceland',
      alt: 'Scenic photograph of Kirkjufell, Iceland',
      attribution: {
        creator: 'Jakub Hałun',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kirkjufell,_Iceland,_20240714_1631_0710.jpg',
        fileTitle: 'File:Kirkjufell, Iceland, 20240714 1631 0710.jpg',
      },
    },
    gallery: [],
  },
  IND: {
    code: 'IND',
    hero: {
      id: 'ind-hero',
      source: require('../../../assets/travel/ind.jpg'),
      location: 'Taj Mahal, Agra, India',
      caption: 'Taj Mahal, Agra, India',
      alt: 'Scenic photograph of Taj Mahal, Agra, India',
      attribution: {
        creator: 'Diego Delso',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:El_Taj_Mahal-Agra_India0028.JPG',
        fileTitle: 'File:El Taj Mahal-Agra India0028.JPG',
      },
    },
    gallery: [],
  },
  BRA: {
    code: 'BRA',
    hero: {
      id: 'bra-hero',
      source: require('../../../assets/travel/bra.jpg'),
      location: 'Sugarloaf Mountain, Rio de Janeiro, Brazil',
      caption: 'Sugarloaf Mountain, Rio de Janeiro, Brazil',
      alt: 'Scenic photograph of Sugarloaf Mountain, Rio de Janeiro, Brazil',
      attribution: {
        creator: 'Acediscovery',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rio-panorama-Botafogo-Sugarloaf.jpg',
        fileTitle: 'File:Rio-panorama-Botafogo-Sugarloaf.jpg',
      },
    },
    gallery: [],
  },
  JOR: {
    code: 'JOR',
    hero: {
      id: 'jor-hero',
      source: require('../../../assets/travel/jor.jpg'),
      location: 'Al-Khazneh, Petra, Jordan',
      caption: 'Al-Khazneh, Petra, Jordan',
      alt: 'Scenic photograph of Al-Khazneh, Petra, Jordan',
      attribution: {
        creator: 'Berthold Werner',
        license: 'CC BY 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Petra_Jordan_BW_23_1.JPG',
        fileTitle: 'File:Petra Jordan BW 23 1.JPG',
      },
    },
    gallery: [],
  },
  NOR: {
    code: 'NOR',
    hero: {
      id: 'nor-hero',
      source: require('../../../assets/travel/nor.jpg'),
      location: 'Geirangerfjord, Norway',
      caption: 'Geirangerfjord, Norway',
      alt: 'Scenic photograph of Geirangerfjord, Norway',
      attribution: {
        creator: 'Ximonic (Simo Räsänen)',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Geirangerfjord_from_%C3%98rnesvingen,_2013_June.jpg',
        fileTitle: 'File:Geirangerfjord from Ørnesvingen, 2013 June.jpg',
      },
    },
    gallery: [],
  },
};

// Attach verified second gallery angles for countries that share curated editorial scenes.
if (DESTINATION_MEDIA_REGISTRY.CHE) {
  DESTINATION_MEDIA_REGISTRY.CHE.gallery = [EDITORIAL_MEDIA_REGISTRY.welcome];
}
if (DESTINATION_MEDIA_REGISTRY.GRC) {
  DESTINATION_MEDIA_REGISTRY.GRC.gallery = [EDITORIAL_MEDIA_REGISTRY.onboarding_discover];
}
if (DESTINATION_MEDIA_REGISTRY.JPN) {
  DESTINATION_MEDIA_REGISTRY.JPN.gallery = [EDITORIAL_MEDIA_REGISTRY.onboarding_search];
}
if (DESTINATION_MEDIA_REGISTRY.ITA) {
  DESTINATION_MEDIA_REGISTRY.ITA.gallery = [EDITORIAL_MEDIA_REGISTRY.onboarding_favourites];
}
