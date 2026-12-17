import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Artifact } from '../types/artifact'
import { SearchBar } from './SearchBar'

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
]

describe('SearchBar', () => {
  it('renders an accessible search input with the expected placeholder and keeps dropdown closed when empty', () => {
    render(<SearchBar artifacts={sampleArtifacts} onSelect={vi.fn()} />)

    const input = screen.getByRole('searchbox', { name: /search artifacts/i })
    expect(input).toHaveAttribute(
      'placeholder',
      'Search artifact, museum, city, or origin...',
    )
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(
      screen.queryByText(/no matching artifacts found/i),
    ).not.toBeInTheDocument()
  })

  it('displays matching artifacts with name, current city, and museum as the user types', async () => {
    const user = userEvent.setup()
    render(<SearchBar artifacts={sampleArtifacts} onSelect={vi.fn()} />)

    const input = screen.getByRole('searchbox', { name: /search artifacts/i })
    await user.type(input, 'London')

    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByText('The Rosetta Stone')).toBeInTheDocument()
    expect(screen.getByText(/London/)).toBeInTheDocument()
    expect(screen.getByText(/The British Museum/)).toBeInTheDocument()
    expect(screen.queryByText('Bust of Nefertiti')).not.toBeInTheDocument()
  })

  it('displays "No matching artifacts found" when nothing matches', async () => {
    const user = userEvent.setup()
    render(<SearchBar artifacts={sampleArtifacts} onSelect={vi.fn()} />)

    const input = screen.getByRole('searchbox', { name: /search artifacts/i })
    await user.type(input, 'Atlantis')

    expect(screen.getByText('No matching artifacts found')).toBeInTheDocument()
  })

  it('invokes onSelect(artifact.id) and clears/closes the dropdown when clicking a result', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<SearchBar artifacts={sampleArtifacts} onSelect={onSelect} />)

    const input = screen.getByRole('searchbox', { name: /search artifacts/i })
    await user.type(input, 'Nefertiti')

    await user.click(screen.getByRole('option', { name: /bust of nefertiti/i }))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith('bust-of-nefertiti')
    expect(input).toHaveValue('')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('clears the input and closes the dropdown when pressing Escape', async () => {
    const user = userEvent.setup()
    render(<SearchBar artifacts={sampleArtifacts} onSelect={vi.fn()} />)

    const input = screen.getByRole('searchbox', { name: /search artifacts/i })
    await user.type(input, 'Rosetta')
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(input).toHaveValue('')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
