import { useEffect, useId, useRef, useState } from 'react'
import type { Artifact } from '../types/artifact'
import { calculateDistanceKm } from '../utils/geo'

const MOBILE_BREAKPOINT_PX = 768

export interface StoryCardProps {
  artifact: Artifact | null
  onClose: () => void
}

export function StoryCard({ artifact, onClose }: StoryCardProps) {
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT_PX,
  )
  const [expandedSheetArtifactId, setExpandedSheetArtifactId] = useState<
    string | null
  >(null)
  const [expandedArtifactId, setExpandedArtifactId] = useState<string | null>(
    null,
  )
  const [failedImageArtifactId, setFailedImageArtifactId] = useState<
    string | null
  >(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const deepDiveId = useId()

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT_PX)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0
    }
  }, [artifact?.id])

  if (!artifact) {
    return null
  }

  const isMobileExpanded = expandedSheetArtifactId === artifact.id
  const isDeepDiveOpen = expandedArtifactId === artifact.id
  const hasImageError = failedImageArtifactId === artifact.id

  const distanceKm = calculateDistanceKm(
    artifact.currentLocation.lat,
    artifact.currentLocation.lng,
    artifact.origin.lat,
    artifact.origin.lng,
  )

  const handleToggleDeepDive = () => {
    setExpandedArtifactId((current) =>
      current === artifact.id ? null : artifact.id,
    )
  }

  const handleExpandMobile = () => {
    setExpandedSheetArtifactId(artifact.id)
  }

  const handleCollapseMobile = () => {
    setExpandedSheetArtifactId(null)
  }

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close artifact details"
      className="absolute top-2.5 right-2.5 z-20 inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-full border border-hairline bg-alabaster/95 text-ink shadow-xs transition-colors hover:bg-stone hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta md:backdrop-blur-xs"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className="h-3.5 w-3.5"
      >
        <path
          d="M4 4L12 12M12 4L4 12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  )

  if (isMobile && !isMobileExpanded) {
    return (
      <aside
        aria-label={`${artifact.name} details`}
        data-testid="story-card-peek"
        className="fixed inset-x-3 bottom-20 z-10 flex flex-col overflow-hidden rounded-2xl border border-hairline bg-alabaster/95 shadow-[0_14px_36px_-16px_rgba(28,25,23,0.22)] md:backdrop-blur-sm"
      >
        {closeButton}

        <div className="px-4 pt-2.5 pb-3.5">
          <button
            type="button"
            onClick={handleExpandMobile}
            aria-label={`Expand ${artifact.name} story`}
            className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
          >
            <span
              aria-hidden="true"
              className="mx-auto mb-2 block h-1 w-9 rounded-full bg-hairline"
            />
            <h2 className="pr-9 font-serif text-[1.15rem] leading-tight font-medium tracking-[-0.015em] text-ink">
              {artifact.name}
            </h2>
            <p className="mt-1 truncate pr-8 font-sans text-xs text-ink-muted">
              {`${artifact.currentLocation.museum} → ${artifact.origin.site}`}
            </p>
          </button>

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 border border-gold/50 bg-gold/10 px-2.5 py-0.5 font-sans text-[0.6875rem] font-medium tracking-[0.06em] text-ink uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-terracotta"
              />
              <span>{`${distanceKm.toLocaleString('en-US')} km from origin`}</span>
            </p>

            <button
              type="button"
              onClick={handleExpandMobile}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.02em] text-alabaster transition-colors hover:bg-terracotta/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
            >
              <span>Read Story</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <path
                  d="M4 10L8 6L12 10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside
      aria-label={`${artifact.name} details`}
      className="fixed inset-x-3 bottom-20 z-30 flex max-h-[75vh] flex-col overflow-hidden rounded-2xl border border-hairline bg-alabaster/95 shadow-[0_14px_36px_-16px_rgba(28,25,23,0.22)] md:inset-x-auto md:top-22 md:right-8 md:bottom-auto md:z-10 md:w-[22rem] md:max-h-[calc(100vh-12rem)] md:bg-alabaster/98 md:backdrop-blur-sm lg:w-[24rem]"
    >
      {closeButton}

      {isMobile && (
        <div className="flex shrink-0 items-center justify-between border-b border-hairline/80 bg-alabaster/98 px-4 py-2 pr-12">
          <button
            type="button"
            onClick={handleCollapseMobile}
            className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-xs font-medium tracking-[0.06em] text-ink-muted uppercase transition-colors hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5 text-terracotta"
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Collapse</span>
          </button>
          <span
            aria-hidden="true"
            className="h-1 w-9 rounded-full bg-hairline"
          />
          <span className="w-12" aria-hidden="true" />
        </div>
      )}

      <div
        ref={scrollContainerRef}
        data-testid="story-card-scroll"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="h-40 w-full overflow-hidden border-b border-hairline bg-stone/70 sm:h-44">
          {hasImageError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-stone/80 px-6 text-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                fill="none"
                className="h-7 w-7 text-terracotta/70"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="11"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <ellipse
                  cx="16"
                  cy="16"
                  rx="5"
                  ry="11"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <line
                  x1="5"
                  y1="16"
                  x2="27"
                  y2="16"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
              </svg>
              <p className="font-serif text-sm italic text-ink-muted">
                Archival plate unavailable
              </p>
            </div>
          ) : (
            <img
              src={artifact.imageUrl}
              alt={artifact.name}
              onError={() => setFailedImageArtifactId(artifact.id)}
              className="h-full w-full object-cover object-[center_25%]"
            />
          )}
        </div>

        <div className="px-5 py-4">
          <p className="font-sans text-[0.6875rem] font-medium tracking-[0.1em] text-terracotta uppercase">
            {artifact.era}
          </p>

          <h2 className="mt-1 font-serif text-[1.45rem] leading-[1.18] font-medium tracking-[-0.015em] text-ink text-balance">
            {artifact.name}
          </h2>

        <p className="mt-2.5 inline-flex items-center gap-1.5 border border-gold/50 bg-gold/10 px-2.5 py-0.5 font-sans text-[0.6875rem] font-medium tracking-[0.06em] text-ink uppercase">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-terracotta"
          />
          <span>{`${distanceKm.toLocaleString('en-US')} km from origin`}</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-y border-hairline/80 py-3">
          <div>
            <p className="font-sans text-[0.625rem] font-semibold tracking-[0.12em] text-ink-muted uppercase">
              Currently Held
            </p>
            <p className="mt-1 font-sans text-xs font-medium leading-snug text-ink">
              {artifact.currentLocation.museum}
            </p>
            <p className="mt-0.5 font-sans text-xs text-ink-muted">
              {`${artifact.currentLocation.city}, ${artifact.currentLocation.country}`}
            </p>
          </div>

          <div className="border-l border-hairline/70 pl-3">
            <p className="font-sans text-[0.625rem] font-semibold tracking-[0.12em] text-ink-muted uppercase">
              Origin in Egypt
            </p>
            <p className="mt-1 font-sans text-xs font-medium leading-snug text-ink">
              {artifact.origin.site}
            </p>
            <p className="mt-0.5 font-sans text-xs text-ink-muted">
              {artifact.origin.region}
            </p>
          </div>
        </div>

        <p className="mt-3.5 font-sans text-[0.875rem] leading-[1.6] text-ink-muted text-pretty">
          {artifact.shortStory}
        </p>

        <div className="mt-4 border-t border-hairline/80 pt-3">
          <button
            type="button"
            onClick={handleToggleDeepDive}
            aria-expanded={isDeepDiveOpen}
            aria-controls={deepDiveId}
            className="flex w-full cursor-pointer items-center justify-between gap-2 py-1 text-left font-sans text-xs font-semibold tracking-[0.08em] text-ink uppercase transition-colors hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
          >
            <span>Deep Dive — Provenance &amp; Specs</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className={`h-4 w-4 shrink-0 text-terracotta transition-transform duration-200 ${isDeepDiveOpen ? 'rotate-180' : ''}`}
            >
              <path
                d="M5.5 7.75L10 12.25L14.5 7.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {isDeepDiveOpen && (
            <dl
              id={deepDiveId}
              className="mt-3 space-y-2.5 border-t border-hairline/60 pt-3 font-sans text-xs"
            >
              <div>
                <dt className="font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Material
                </dt>
                <dd className="mt-0.5 leading-relaxed text-ink">
                  {artifact.deepDive.material}
                </dd>
              </div>
              <div>
                <dt className="font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Dimensions
                </dt>
                <dd className="mt-0.5 leading-relaxed text-ink">
                  {artifact.deepDive.dimensions}
                </dd>
              </div>
              <div>
                <dt className="font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Year Left Egypt
                </dt>
                <dd className="mt-0.5 leading-relaxed text-ink">
                  {artifact.deepDive.yearLeftEgypt}
                </dd>
              </div>
              <div>
                <dt className="font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Departure Context
                </dt>
                <dd className="mt-0.5 leading-relaxed text-ink-muted text-pretty">
                  {artifact.deepDive.departureContext}
                </dd>
              </div>
              <div>
                <dt className="font-semibold tracking-[0.08em] text-ink-muted uppercase">
                  Repatriation Status
                </dt>
                <dd className="mt-0.5 leading-relaxed text-ink-muted text-pretty">
                  {artifact.deepDive.repatriationStatus}
                </dd>
              </div>
            </dl>
          )}
        </div>
        </div>
      </div>
    </aside>
  )
}
