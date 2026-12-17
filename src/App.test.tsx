import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { forwardRef, useImperativeHandle } from 'react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

interface MockGlobePoint {
  id: string
  name: string
}

interface MockGlobeProps {
  pointsData?: MockGlobePoint[]
  onPointClick?: (point: object) => void
}

vi.mock('react-globe.gl', () => {
  const MockGlobe = forwardRef<
    { pointOfView: ReturnType<typeof vi.fn> },
    MockGlobeProps
  >((props, ref) => {
    useImperativeHandle(ref, () => ({
      pointOfView: vi.fn(),
    }))

    return (
      <div data-testid="mock-globe">
        {(props.pointsData ?? []).map((point) => (
          <button
            key={point.id}
            type="button"
            data-testid={`globe-pin-${point.id}`}
            onClick={() => props.onPointClick?.(point)}
          >
            {point.name}
          </button>
        ))}
      </div>
    )
  })

  return { default: MockGlobe }
})

describe('App', () => {
  it('renders the Kemet Abroad masthead title and subtitle inside a dynamic viewport container (h-dvh)', () => {
    const { container } = render(<App />)

    expect(container.firstElementChild).toHaveClass('h-dvh')
    expect(container.firstElementChild).not.toHaveClass('h-screen')
    expect(
      screen.getByRole('heading', { name: /kemet abroad/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/egyptian masterpieces around the world/i),
    ).toBeInTheDocument()
  })

  it('renders an editorial badge showing the number of mapped masterpieces', () => {
    render(<App />)

    expect(screen.getByText(/12 masterpieces mapped/i)).toBeInTheDocument()
  })

  it('starts the guided tour on Next and wraps to 12 / 12 on Previous', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText('Start Tour (12)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /next/i }))
    expect(
      screen.getByText('1 / 12 — The Rosetta Stone'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /previous/i }))
    expect(screen.getByText(/12 \/ 12 — /)).toBeInTheDocument()
  })

  it('selects an artifact from the search bar and updates the TourBar', async () => {
    const user = userEvent.setup()
    render(<App />)

    const searchInput = screen.getByRole('searchbox', {
      name: /search artifacts/i,
    })
    await user.type(searchInput, 'Nefertiti')
    await user.click(
      screen.getByRole('option', { name: /bust of nefertiti/i }),
    )

    expect(
      screen.getByText('2 / 12 — Bust of Nefertiti'),
    ).toBeInTheDocument()
  })

  it('opens StoryCard on selection, reveals Deep Dive provenance on toggle, and hides on close', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(
      screen.queryByRole('complementary', { name: /details/i }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /next/i }))

    expect(
      screen.getByRole('heading', { name: 'The Rosetta Stone' }),
    ).toBeInTheDocument()
    expect(screen.getByText('3,345 km from origin')).toBeInTheDocument()

    const deepDiveButton = screen.getByRole('button', {
      name: /deep dive — provenance & specs/i,
    })
    expect(
      screen.queryByText(/Capitulation of Alexandria/i),
    ).not.toBeInTheDocument()

    await user.click(deepDiveButton)
    expect(screen.getByText(/Capitulation of Alexandria/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Close artifact details' }),
    )
    expect(
      screen.queryByRole('heading', { name: 'The Rosetta Stone' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Start Tour (12)')).toBeInTheDocument()
  })

  it('opens StoryCard and updates TourBar when clicking a globe pin', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByTestId('globe-pin-dendera-zodiac'))

    expect(
      screen.getByRole('heading', { name: 'The Dendera Zodiac' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('3 / 12 — The Dendera Zodiac'),
    ).toBeInTheDocument()
  })

  it('supports ArrowRight, ArrowLeft, and Escape keyboard navigation while ignoring arrows inside inputs', async () => {
    const user = userEvent.setup()
    render(<App />)

    // ArrowRight starts the tour at artifact 1
    await user.keyboard('{ArrowRight}')
    expect(
      screen.getByText('1 / 12 — The Rosetta Stone'),
    ).toBeInTheDocument()

    // ArrowRight advances to artifact 2
    await user.keyboard('{ArrowRight}')
    expect(
      screen.getByText('2 / 12 — Bust of Nefertiti'),
    ).toBeInTheDocument()

    // Focus inside SearchBar input: ArrowRight and ArrowLeft must NOT change selection
    const searchInput = screen.getByRole('searchbox', {
      name: /search artifacts/i,
    })
    await user.click(searchInput)
    await user.keyboard('{ArrowRight}{ArrowLeft}')
    expect(
      screen.getByText('2 / 12 — Bust of Nefertiti'),
    ).toBeInTheDocument()

    // Blur input: ArrowLeft moves back to artifact 1
    searchInput.blur()
    await user.keyboard('{ArrowLeft}')
    expect(
      screen.getByText('1 / 12 — The Rosetta Stone'),
    ).toBeInTheDocument()

    // Escape clears selection and closes StoryCard
    await user.keyboard('{Escape}')
    expect(
      screen.queryByRole('heading', { name: 'The Rosetta Stone' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Start Tour (12)')).toBeInTheDocument()
  })

  it('completes the full V1 user journey from search to deep dive, keyboard tour, and Escape close', async () => {
    const user = userEvent.setup()
    render(<App />)

    // 1. Initial load: masthead, mapped badge, search bar, and tour bar
    expect(
      screen.getByRole('heading', { name: /kemet abroad/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/12 masterpieces mapped/i)).toBeInTheDocument()
    expect(screen.getByText('Start Tour (12)')).toBeInTheDocument()

    // 2. Search "Nefertiti" and click result -> StoryCard opens & TourBar updates to 2 / 12
    const searchInput = screen.getByRole('searchbox', {
      name: /search artifacts/i,
    })
    await user.type(searchInput, 'Nefertiti')
    await user.click(
      screen.getByRole('option', { name: /bust of nefertiti/i }),
    )

    expect(
      screen.getByRole('heading', { name: 'Bust of Nefertiti' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('2 / 12 — Bust of Nefertiti'),
    ).toBeInTheDocument()

    // 3. Open Deep Dive -> provenance details appear
    const deepDiveButton = screen.getByRole('button', {
      name: /deep dive — provenance & specs/i,
    })
    expect(deepDiveButton).toHaveAttribute('aria-expanded', 'false')
    await user.click(deepDiveButton)
    expect(deepDiveButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('1913')).toBeInTheDocument()

    // 4. Press ArrowRight -> advances to 3 / 12 — The Dendera Zodiac and Deep Dive resets to collapsed
    await user.keyboard('{ArrowRight}')
    expect(
      screen.getByRole('heading', { name: 'The Dendera Zodiac' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('3 / 12 — The Dendera Zodiac'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /deep dive — provenance & specs/i }),
    ).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(/Sandstone bas-relief/i)).not.toBeInTheDocument()

    // 5. Press Escape -> StoryCard closes and TourBar returns to Start Tour (12)
    await user.keyboard('{Escape}')
    expect(
      screen.queryByRole('heading', { name: 'The Dendera Zodiac' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Start Tour (12)')).toBeInTheDocument()
  })
})
