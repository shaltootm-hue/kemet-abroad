import { describe, it, expect } from 'vitest';
import { calculateDistanceKm, calculateMidpoint, buildJourneyArc } from './geo';
import type { Artifact } from '../types/artifact';

const mockRosettaStone: Artifact = {
  id: 'rosetta-stone',
  name: 'The Rosetta Stone',
  era: 'Ptolemaic Period, 196 BCE',
  shortStory: 'Key to deciphering Egyptian hieroglyphs.',
  imageUrl: 'https://example.com/rosetta.jpg',
  origin: {
    site: 'Rashid (Rosetta)',
    region: 'Nile Delta, Egypt',
    lat: 31.4044,
    lng: 30.4164,
  },
  currentLocation: {
    museum: 'The British Museum',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5194,
    lng: -0.127,
  },
  deepDive: {
    material: 'Granodiorite',
    dimensions: '112.3 cm × 75.7 cm × 28.4 cm',
    yearLeftEgypt: '1801',
    departureContext: 'Capitulation of Alexandria',
    repatriationStatus: 'Actively contested',
  },
};

describe('calculateDistanceKm', () => {
  it('returns 0 for identical coordinates', () => {
    expect(calculateDistanceKm(30.0444, 31.2357, 30.0444, 31.2357)).toBe(0);
  });

  it('calculates approximate distance from Rashid to London (~3,300–3,400 km)', () => {
    const distance = calculateDistanceKm(31.4044, 30.4164, 51.5194, -0.127);
    expect(distance).toBeGreaterThan(3300);
    expect(distance).toBeLessThan(3450);
  });

  it('calculates approximate transatlantic distance from Giza to Boston (~8,700–8,900 km)', () => {
    const distance = calculateDistanceKm(29.9792, 31.1342, 42.3394, -71.094);
    expect(distance).toBeGreaterThan(8700);
    expect(distance).toBeLessThan(8950);
  });
});

describe('calculateMidpoint', () => {
  it('computes the geographic midpoint between two coordinates', () => {
    const midpoint = calculateMidpoint(30, 30, 50, 10);
    expect(midpoint.lat).toBe(40);
    expect(midpoint.lng).toBe(20);
  });

  it('returns a higher camera altitude for transatlantic distances than European distances', () => {
    const europeView = calculateMidpoint(25.6995, 32.6391, 48.8656, 2.3212); // Luxor -> Paris
    const usView = calculateMidpoint(29.9792, 31.1342, 42.3394, -71.094); // Giza -> Boston

    expect(usView.altitude).toBeGreaterThan(europeView.altitude);
  });
});

describe('buildJourneyArc', () => {
  it('creates an arc from currentLocation back to origin with a formatted label', () => {
    const arc = buildJourneyArc(mockRosettaStone);

    expect(arc.startLat).toBe(51.5194);
    expect(arc.startLng).toBe(-0.127);
    expect(arc.endLat).toBe(31.4044);
    expect(arc.endLng).toBe(30.4164);
    expect(arc.label).toContain('The Rosetta Stone');
    expect(arc.label).toContain('London → Rashid (Rosetta)');
    expect(arc.label).toMatch(/km\)$/);
  });
});