import { render, screen } from '@testing-library/react'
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
})
