import { describe, expect, it } from 'vitest'
import type { Artifact } from '../types/artifact'
import { filterArtifacts } from './search'

const sampleArtifacts: Artifact[] = [
  {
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
  },
  {
    id: 'bust-of-nefertiti',
    name: 'Bust of Nefertiti',
    era: 'New Kingdom, 18th Dynasty',
    shortStory: 'Painted limestone bust of Queen Nefertiti.',
    imageUrl: 'https://example.com/nefertiti.jpg',
    origin: {
      site: 'Tell el-Amarna',
      region: 'Minya, Middle Egypt',
      lat: 27.6461,
      lng: 30.8989,
    },
    currentLocation: {
      museum: 'Neues Museum',
      city: 'Berlin',
      country: 'Germany',
      lat: 52.5202,
      lng: 13.3976,
    },
    deepDive: {
      material: 'Painted limestone',
      dimensions: '48 cm height',
      yearLeftEgypt: '1913',
      departureContext: 'Excavated by German Oriental Society',
      repatriationStatus: 'Ongoing dispute',
    },
  },
  {
    id: 'dendera-zodiac',
    name: 'The Dendera Zodiac',
    era: 'Late Ptolemaic Period, c. 50 BCE',
    shortStory: 'Circular sandstone bas-relief planisphere.',
    imageUrl: 'https://example.com/dendera.jpg',
    origin: {
      site: 'Temple of Hathor, Dendera',
      region: 'Qena, Upper Egypt',
      lat: 26.1419,
      lng: 32.6703,
    },
    currentLocation: {
      museum: 'Musée du Louvre',
      city: 'Paris',
      country: 'France',
      lat: 48.8606,
      lng: 2.3376,
    },
    deepDive: {
      material: 'Sandstone',
      dimensions: '255 cm × 253 cm',
      yearLeftEgypt: '1821',
      departureContext: 'Extracted from temple ceiling',
      repatriationStatus: 'Contested',
    },
  },
]

describe('filterArtifacts', () => {
  it('returns an empty array when query is empty or whitespace', () => {
    expect(filterArtifacts(sampleArtifacts, '')).toEqual([])
    expect(filterArtifacts(sampleArtifacts, '   \t\n  ')).toEqual([])
  })

  it('matches case-insensitively across name, museum, city, country, and origin site', () => {
    expect(filterArtifacts(sampleArtifacts, 'nefertiti')).toHaveLength(1)
    expect(filterArtifacts(sampleArtifacts, 'NEFERTITI')[0].id).toBe(
      'bust-of-nefertiti',
    )

    expect(filterArtifacts(sampleArtifacts, 'british museum')[0].id).toBe(
      'rosetta-stone',
    )
    expect(filterArtifacts(sampleArtifacts, 'PARIS')[0].id).toBe(
      'dendera-zodiac',
    )
    expect(filterArtifacts(sampleArtifacts, 'germany')[0].id).toBe(
      'bust-of-nefertiti',
    )
    expect(filterArtifacts(sampleArtifacts, 'hathor')[0].id).toBe(
      'dendera-zodiac',
    )
  })

  it('returns an empty array when nothing matches', () => {
    expect(filterArtifacts(sampleArtifacts, 'Tutankhamun')).toEqual([])
  })
})
