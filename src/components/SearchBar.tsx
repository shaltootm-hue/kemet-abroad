import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import type { Artifact } from '../types/artifact'
import { filterArtifacts } from '../utils/search'

export interface SearchBarProps {
  artifacts: readonly Artifact[]
  onSelect: (id: string) => void
}

export function SearchBar({ artifacts, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const listboxId = useId()

  const trimmedQuery = query.trim()
  const isOpen = trimmedQuery.length > 0

  const results = useMemo(
    () => filterArtifacts(artifacts, query),
    [artifacts, query],
  )

  const handleSelect = (id: string) => {
    onSelect(id)
    setQuery('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && query.length > 0) {
      event.preventDefault()
      setQuery('')
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-4 top-28 z-20 sm:inset-x-6 sm:top-32 md:inset-x-auto md:top-8 md:right-8 md:w-72 lg:w-80">
      <div className="pointer-events-auto relative flex items-center rounded-full border border-hairline bg-alabaster/95 px-3.5 py-2 shadow-[0_8px_24px_-12px_rgba(28,25,23,0.16)] md:backdrop-blur-sm transition-colors focus-within:border-terracotta/70 focus-within:bg-white/95">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="mr-2.5 h-4 w-4 shrink-0 text-ink-muted"
        >
          <circle
            cx="9"
            cy="9"
            r="5.75"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M13.5 13.5L17 17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search artifacts"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          placeholder="Search artifact, museum, city, or origin..."
          className="w-full min-w-0 bg-transparent font-sans text-sm text-ink placeholder:text-ink-muted/80 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />

        {query.length > 0 && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="ml-2 inline-flex min-h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-stone/80 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <path
                d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="pointer-events-auto mt-2 overflow-hidden rounded-2xl border border-hairline bg-alabaster/98 shadow-[0_14px_34px_-14px_rgba(28,25,23,0.2)] md:backdrop-blur-sm">
          {results.length > 0 ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="Matching artifacts"
              className="max-h-72 divide-y divide-hairline/60 overflow-y-auto py-1"
            >
              {results.map((artifact) => (
                <li key={artifact.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => handleSelect(artifact.id)}
                    className="group flex w-full cursor-pointer flex-col items-start px-4 py-2.5 text-left transition-colors hover:bg-stone/65 focus-visible:bg-stone/75 focus-visible:outline-none"
                  >
                    <span className="font-serif text-[0.95rem] leading-snug font-medium text-ink transition-colors group-hover:text-terracotta">
                      {artifact.name}
                    </span>
                    <span className="mt-0.5 font-sans text-xs text-ink-muted">
                      {`${artifact.currentLocation.museum} · ${artifact.currentLocation.city}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p
              id={listboxId}
              className="px-4 py-3.5 font-sans text-xs text-ink-muted"
            >
              No matching artifacts found
            </p>
          )}
        </div>
      )}
    </div>
  )
}
