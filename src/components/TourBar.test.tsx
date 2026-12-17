import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Artifact } from '../types/artifact'
import { TourBar } from './TourBar'

const sampleArtifact: Artifact = {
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
}

describe('TourBar', () => {
  it('shows "Start Tour (12)" when no artifact is selected', () => {
    render(
      <TourBar
        selectedArtifact={null}
        selectedIndex={-1}
        total={12}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />,
    )

    expect(screen.getByText('Start Tour (12)')).toBeInTheDocument()
  })

  it('shows "{index + 1} / {total} — {artifact.name}" when an artifact is selected', () => {
    render(
      <TourBar
        selectedArtifact={sampleArtifact}
        selectedIndex={0}
        total={12}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />,
    )

    expect(
      screen.getByText('1 / 12 — The Rosetta Stone'),
    ).toBeInTheDocument()
  })

  it('invokes onPrev and onNext when clicking Previous and Next buttons', async () => {
    const user = userEvent.setup()
    const onPrev = vi.fn()
    const onNext = vi.fn()

    render(
      <TourBar
        selectedArtifact={sampleArtifact}
        selectedIndex={0}
        total={12}
        onPrev={onPrev}
        onNext={onNext}
      />,
    )

    await user.click(screen.getByRole('button', { name: /previous/i }))
    expect(onPrev).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /next/i }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })
})
