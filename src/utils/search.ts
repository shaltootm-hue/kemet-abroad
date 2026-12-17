import type { Artifact } from '../types/artifact'

/**
 * Filters artifacts using case-insensitive substring matching across
 * name, current museum/city/country, and original discovery site.
 * Returns an empty array when the query is blank.
 */
export function filterArtifacts(
  artifacts: readonly Artifact[],
  query: string,
): Artifact[] {
  const normalized = query.trim().toLowerCase()
  if (normalized.length === 0) {
    return []
  }

  return artifacts.filter((artifact) => {
    const searchableFields = [
      artifact.name,
      artifact.currentLocation.museum,
      artifact.currentLocation.city,
      artifact.currentLocation.country,
      artifact.origin.site,
    ]

    return searchableFields.some((field) =>
      field.toLowerCase().includes(normalized),
    )
  })
}
