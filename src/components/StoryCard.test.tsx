import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Artifact } from '../types/artifact'
import { StoryCard } from './StoryCard'

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
}

const rosettaStone: Artifact = {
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
    dimensions: '112.3 cm × 75.7 cm × 28.4 cm (760 kg)',
    yearLeftEgypt: '1801',
    departureContext: 'Seized under the Capitulation of Alexandria.',
    repatriationStatus: 'Actively contested.',
  },
}

const nefertitiBust: Artifact = {
  id: 'bust-of-nefertiti',
  name: 'Bust of Nefertiti',
  era: 'New Kingdom, 18th Dynasty (Amarna Period, c. 1345 BCE)',
  shortStory: 'Painted limestone portrait bust of Queen Nefertiti.',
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
    material: 'Painted stucco-coated limestone',
    dimensions: '48 cm height (20 kg)',
    yearLeftEgypt: '1913',
    departureContext: 'Exported under colonial-era partage division.',
    repatriationStatus: 'High-profile ongoing dispute.',
  },
}

describe('StoryCard', () => {
  beforeEach(() => {
    setViewportWidth(1280)
  })

  it('renders nothing when artifact is null', () => {
    const { container } = render(
      <StoryCard artifact={null} onClose={vi.fn()} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('displays Essentials including title, era, current location, origin, distance badge, and shortStory', () => {
    render(<StoryCard artifact={rosettaStone} onClose={vi.fn()} />)

    expect(
      screen.getByRole('heading', { name: 'The Rosetta Stone' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Ptolemaic Period, 196 BCE')).toBeInTheDocument()
    expect(screen.getByText(/The British Museum/)).toBeInTheDocument()
    expect(screen.getByText(/London/)).toBeInTheDocument()
    expect(screen.getByText(/Rashid \(Rosetta\)/)).toBeInTheDocument()
    expect(screen.getByText(/Nile Delta, Egypt/)).toBeInTheDocument()
    expect(screen.getByText('3,345 km from origin')).toBeInTheDocument()
    expect(
      screen.getByText('Key to deciphering Egyptian hieroglyphs.'),
    ).toBeInTheDocument()
  })

  it('renders the artifact image and displays a graceful editorial fallback on image error', () => {
    render(<StoryCard artifact={rosettaStone} onClose={vi.fn()} />)

    const image = screen.getByRole('img', { name: 'The Rosetta Stone' })
    expect(image).toHaveAttribute('src', 'https://example.com/rosetta.jpg')

    fireEvent.error(image)

    expect(
      screen.queryByRole('img', { name: 'The Rosetta Stone' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText(/archival plate unavailable/i)).toBeInTheDocument()
  })

  it('hides Deep Dive details by default, reveals them on toggle, and collapses when artifact changes', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <StoryCard artifact={rosettaStone} onClose={vi.fn()} />,
    )

    const toggleButton = screen.getByRole('button', {
      name: /deep dive — provenance & specs/i,
    })
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Granodiorite')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Seized under the Capitulation of Alexandria.'),
    ).not.toBeInTheDocument()

    await user.click(toggleButton)

    expect(toggleButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Granodiorite')).toBeInTheDocument()
    expect(
      screen.getByText('112.3 cm × 75.7 cm × 28.4 cm (760 kg)'),
    ).toBeInTheDocument()
    expect(screen.getByText('1801')).toBeInTheDocument()
    expect(
      screen.getByText('Seized under the Capitulation of Alexandria.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Actively contested.')).toBeInTheDocument()

    rerender(<StoryCard artifact={nefertitiBust} onClose={vi.fn()} />)

    const resetToggleButton = screen.getByRole('button', {
      name: /deep dive — provenance & specs/i,
    })
    expect(resetToggleButton).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByText('Painted stucco-coated limestone'),
    ).not.toBeInTheDocument()
  })

  it('invokes onClose when clicking the close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<StoryCard artifact={rosettaStone} onClose={onClose} />)

    await user.click(
      screen.getByRole('button', { name: 'Close artifact details' }),
    )

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('places the image and all text inside a single scrollable container while keeping the close button pinned on desktop', () => {
    render(<StoryCard artifact={rosettaStone} onClose={vi.fn()} />)

    const scrollContainer = screen.getByTestId('story-card-scroll')
    expect(scrollContainer).toHaveClass('overflow-y-auto')

    const image = screen.getByRole('img', { name: 'The Rosetta Stone' })
    const heading = screen.getByRole('heading', { name: 'The Rosetta Stone' })
    const deepDiveToggle = screen.getByRole('button', {
      name: /deep dive — provenance & specs/i,
    })
    const closeButton = screen.getByRole('button', {
      name: 'Close artifact details',
    })

    expect(scrollContainer).toContainElement(image)
    expect(scrollContainer).toContainElement(heading)
    expect(scrollContainer).toContainElement(deepDiveToggle)
    expect(scrollContainer).not.toContainElement(closeButton)
    expect(image).toHaveClass('object-cover')
    expect(image.parentElement).toHaveClass('h-40', 'sm:h-44')
  })

  it('defaults to a compact Peek sheet on mobile, expands on Read Story, collapses back to Peek, and resets to Peek when artifact changes', async () => {
    setViewportWidth(390)
    const user = userEvent.setup()

    const { rerender } = render(
      <StoryCard artifact={rosettaStone} onClose={vi.fn()} />,
    )

    // Default Peek state on mobile
    expect(
      screen.getByRole('heading', { name: 'The Rosetta Stone' }),
    ).toBeInTheDocument()
    expect(screen.getByText('3,345 km from origin')).toBeInTheDocument()
    expect(screen.getByText(/The British Museum.*Rashid \(Rosetta\)/)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /read story/i }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Key to deciphering Egyptian hieroglyphs.'),
    ).not.toBeInTheDocument()

    // Expand to full sheet
    await user.click(screen.getByRole('button', { name: /read story/i }))

    const aside = screen.getByRole('complementary', {
      name: 'The Rosetta Stone details',
    })
    expect(aside).toHaveClass('max-h-[75vh]')
    expect(
      screen.getByText('Key to deciphering Egyptian hieroglyphs.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'The Rosetta Stone' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /collapse/i }),
    ).toBeInTheDocument()

    // Collapse back to Peek
    await user.click(screen.getByRole('button', { name: /collapse/i }))
    expect(
      screen.getByRole('button', { name: /read story/i }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Key to deciphering Egyptian hieroglyphs.'),
    ).not.toBeInTheDocument()

    // Expand again, then change artifact -> should auto-reset to Peek
    await user.click(screen.getByRole('button', { name: /read story/i }))
    expect(
      screen.getByText('Key to deciphering Egyptian hieroglyphs.'),
    ).toBeInTheDocument()

    rerender(<StoryCard artifact={nefertitiBust} onClose={vi.fn()} />)

    expect(
      screen.getByRole('heading', { name: 'Bust of Nefertiti' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /read story/i }),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Painted limestone portrait bust of Queen Nefertiti.'),
    ).not.toBeInTheDocument()
  })
})


