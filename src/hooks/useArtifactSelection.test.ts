import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Artifact } from '../types/artifact'
import { useArtifactSelection } from './useArtifactSelection'

function makeArtifact(id: string, name: string): Artifact {
  return {
    id,
    name,
    era: 'New Kingdom',
    shortStory: 'Summary',
    imageUrl: 'https://example.com/image.jpg',
    origin: { site: 'Luxor', region: 'Upper Egypt', lat: 25.7, lng: 32.6 },
    currentLocation: {
      museum: 'Museum',
      city: 'London',
      country: 'UK',
      lat: 51.5,
      lng: -0.1,
    },
    deepDive: {
      material: 'Granite',
      dimensions: '100 cm',
      yearLeftEgypt: '1801',
      departureContext: 'Context',
      repatriationStatus: 'Status',
    },
  }
}

const sampleArtifacts: Artifact[] = [
  makeArtifact('rosetta-stone', 'The Rosetta Stone'),
  makeArtifact('bust-of-nefertiti', 'Bust of Nefertiti'),
  makeArtifact('dendera-zodiac', 'The Dendera Zodiac'),
]

describe('useArtifactSelection', () => {
  it('starts with no artifact selected and selectedIndex of -1', () => {
    const { result } = renderHook(() => useArtifactSelection(sampleArtifacts))

    expect(result.current.selectedArtifact).toBeNull()
    expect(result.current.selectedIndex).toBe(-1)
  })

  it('selects a matching artifact by id and updates selectedIndex', () => {
    const { result } = renderHook(() => useArtifactSelection(sampleArtifacts))

    act(() => {
      result.current.selectArtifact('bust-of-nefertiti')
    })

    expect(result.current.selectedArtifact?.id).toBe('bust-of-nefertiti')
    expect(result.current.selectedIndex).toBe(1)
  })

  it('clears the selection back to null and -1', () => {
    const { result } = renderHook(() => useArtifactSelection(sampleArtifacts))

    act(() => {
      result.current.selectArtifact('rosetta-stone')
    })
    expect(result.current.selectedIndex).toBe(0)

    act(() => {
      result.current.clearSelection()
    })

    expect(result.current.selectedArtifact).toBeNull()
    expect(result.current.selectedIndex).toBe(-1)
  })

  it('advances with nextArtifact from none to 0, sequentially, and wraps to 0', () => {
    const { result } = renderHook(() => useArtifactSelection(sampleArtifacts))

    act(() => {
      result.current.nextArtifact()
    })
    expect(result.current.selectedIndex).toBe(0)
    expect(result.current.selectedArtifact?.id).toBe('rosetta-stone')

    act(() => {
      result.current.nextArtifact()
    })
    expect(result.current.selectedIndex).toBe(1)

    act(() => {
      result.current.nextArtifact()
    })
    expect(result.current.selectedIndex).toBe(2)

    act(() => {
      result.current.nextArtifact()
    })
    expect(result.current.selectedIndex).toBe(0)
    expect(result.current.selectedArtifact?.id).toBe('rosetta-stone')
  })

  it('moves backward with prevArtifact from none to last, sequentially, and wraps from 0 to last', () => {
    const { result } = renderHook(() => useArtifactSelection(sampleArtifacts))

    act(() => {
      result.current.prevArtifact()
    })
    expect(result.current.selectedIndex).toBe(2)
    expect(result.current.selectedArtifact?.id).toBe('dendera-zodiac')

    act(() => {
      result.current.prevArtifact()
    })
    expect(result.current.selectedIndex).toBe(1)

    act(() => {
      result.current.prevArtifact()
    })
    expect(result.current.selectedIndex).toBe(0)

    act(() => {
      result.current.prevArtifact()
    })
    expect(result.current.selectedIndex).toBe(2)
    expect(result.current.selectedArtifact?.id).toBe('dendera-zodiac')
  })
})
