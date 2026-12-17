import { describe, expect, it } from 'vitest'
import rawArtifacts from './artifacts.json'
import type { Artifact } from '../types/artifact'

const artifacts: Artifact[] = rawArtifacts
const bundledArtifactImages = import.meta.glob('/public/images/artifacts/*.jpg')

describe('artifacts dataset', () => {
  it('contains exactly 12 artifacts with unique ids', () => {
    expect(artifacts).toHaveLength(12)

    const ids = artifacts.map((artifact) => artifact.id)
    expect(new Set(ids).size).toBe(12)
    for (const id of ids) {
      expect(id.trim().length).toBeGreaterThan(0)
    }
  })

  it('has valid latitude and longitude bounds for every origin and currentLocation', () => {
    for (const artifact of artifacts) {
      expect(artifact.origin.lat).toBeGreaterThanOrEqual(-90)
      expect(artifact.origin.lat).toBeLessThanOrEqual(90)
      expect(artifact.origin.lng).toBeGreaterThanOrEqual(-180)
      expect(artifact.origin.lng).toBeLessThanOrEqual(180)

      expect(artifact.currentLocation.lat).toBeGreaterThanOrEqual(-90)
      expect(artifact.currentLocation.lat).toBeLessThanOrEqual(90)
      expect(artifact.currentLocation.lng).toBeGreaterThanOrEqual(-180)
      expect(artifact.currentLocation.lng).toBeLessThanOrEqual(180)
    }
  })

  it('has non-empty name, era, shortStory, and all deepDive fields for every artifact', () => {
    for (const artifact of artifacts) {
      expect(artifact.name.trim().length).toBeGreaterThan(0)
      expect(artifact.era.trim().length).toBeGreaterThan(0)
      expect(artifact.shortStory.trim().length).toBeGreaterThan(0)

      expect(artifact.deepDive.material.trim().length).toBeGreaterThan(0)
      expect(artifact.deepDive.dimensions.trim().length).toBeGreaterThan(0)
      expect(artifact.deepDive.yearLeftEgypt.trim().length).toBeGreaterThan(0)
      expect(artifact.deepDive.departureContext.trim().length).toBeGreaterThan(0)
      expect(artifact.deepDive.repatriationStatus.trim().length).toBeGreaterThan(0)
    }
  })

  it('uses bundled local image assets that exist in public/images/artifacts', () => {
    for (const artifact of artifacts) {
      expect(artifact.imageUrl).toBe(`/images/artifacts/${artifact.id}.jpg`)
      expect(
        bundledArtifactImages[`/public${artifact.imageUrl}`],
        `Missing image file for ${artifact.id}`,
      ).toBeDefined()
    }
  })
})

