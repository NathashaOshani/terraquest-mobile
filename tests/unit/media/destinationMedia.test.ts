import {
  formatAttributionLine,
  getDestinationGallery,
  getDestinationHeroPhoto,
  getDestinationMedia,
  getLocalVerifiedDestinationCodes,
  getRegionRepresentativePhoto,
  getRemoteVerifiedDestinationCodes,
  getVerifiedDestinationCodes,
  hasDestinationMedia,
} from '@/features/media/destinationMediaHelpers';
import { DESTINATION_REMOTE_MEDIA_MANIFEST } from '@/features/media/destinationMediaManifest';
import {
  DESTINATION_MEDIA_REGISTRY,
  EDITORIAL_MEDIA_REGISTRY,
} from '@/features/media/destinationMediaRegistry';

describe('Hybrid destination photography registry & helpers', () => {
  it('resolves local curated photos (LKA, JPN + gallery) with priority over remote manifest', () => {
    expect(hasDestinationMedia('lka')).toBe(true);
    const lka = getDestinationHeroPhoto('lka');
    expect(lka?.id).toBe('lka-hero');
    expect(lka?.attribution.creator).toBeTruthy();

    const jpnGallery = getDestinationGallery('JPN');
    expect(jpnGallery.length).toBeGreaterThanOrEqual(2);
    expect(jpnGallery[0].id).toBe('jpn-hero');
  });

  it('resolves verified remote photographs (DEU, THA) with HTTPS URLs and full attribution metadata', () => {
    const deu = getDestinationHeroPhoto('DEU');
    const tha = getDestinationHeroPhoto('tha');

    expect(deu?.id).toBe('deu-remote-hero');
    expect(tha?.id).toBe('tha-remote-hero');
    expect(deu?.source).toMatchObject({ uri: expect.stringMatching(/^https:\/\//) });
    expect(tha?.source).toMatchObject({ uri: expect.stringMatching(/^https:\/\//) });
    expect(formatAttributionLine(deu!.attribution)).toContain('Wikimedia Commons');
  });

  it('returns null for real catalog codes without verified photography (e.g. ATA) so flag fallback applies', () => {
    // Derive a missing code directly from the registry rather than inventing a fake code
    expect(DESTINATION_MEDIA_REGISTRY.ATA).toBeUndefined();
    expect(DESTINATION_REMOTE_MEDIA_MANIFEST.ATA).toBeUndefined();

    expect(hasDestinationMedia('ATA')).toBe(false);
    expect(getDestinationMedia('ATA')).toBeNull();
    expect(getDestinationGallery('ATA')).toEqual([]);
    expect(getDestinationMedia('INVALID')).toBeNull();
    expect(getDestinationMedia(null)).toBeNull();
  });

  it('provides verified representative photographs for all 6 geographic regions and null for Other', () => {
    for (const region of ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania', 'Antarctic'] as const) {
      const photo = getRegionRepresentativePhoto(region);
      expect(photo).not.toBeNull();
      expect(photo?.attribution.license).toBeTruthy();
    }
    expect(getRegionRepresentativePhoto('Other')).toBeNull();
  });

  it('maintains disjoint local/remote ISO keys, existing local JPEG files, and accurate coverage count', () => {
    const localCodes = getLocalVerifiedDestinationCodes();
    const remoteCodes = getRemoteVerifiedDestinationCodes();
    const allCodes = getVerifiedDestinationCodes();

    expect(localCodes.length).toBe(16);
    expect(remoteCodes.length).toBe(212);
    expect(allCodes.length).toBe(228);

    // Ensure no overlap between local and remote keys
    const localSet = new Set(localCodes);
    for (const rc of remoteCodes) {
      expect(localSet.has(rc)).toBe(false);
    }

    // Verify all 16 local country assets and 4 editorial assets resolved cleanly via static require()
    const editorialEntries = Object.values(EDITORIAL_MEDIA_REGISTRY);
    expect(editorialEntries.length).toBe(4);
    for (const photo of editorialEntries) {
      expect(photo.source).toBeTruthy();
      expect(photo.attribution.license).toBeTruthy();
    }
    for (const code of localCodes) {
      expect(DESTINATION_MEDIA_REGISTRY[code]?.hero.source).toBeTruthy();
    }
  });
});
