import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the Kemet Abroad masthead title and subtitle', () => {
    render(<App />)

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
    expect(screen.queryByText(/Capitulation of Alexandria/i)).not.toBeInTheDocument()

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
})
