import { FilterState, FilterOptions } from '@/types/filters'

// Re-export types for convenience
export type { FilterState, FilterOptions }

/**
 * Builds a CQL filter string from the filter state
 * @param filters - The current filter state
 * @returns CQL filter string or undefined if no filters are active
 */
export function buildCQLFilter(filters: FilterState): string | undefined {
  const conditions: string[] = []

  // Location filters
  if (filters.state) {
    conditions.push(`state = '${escapeSQL(filters.state)}'`)
  }
  if (filters.district) {
    conditions.push(`district = '${escapeSQL(filters.district)}'`)
  }
  if (filters.city) {
    conditions.push(`city = '${escapeSQL(filters.city)}'`)
  }
  if (filters.village) {
    conditions.push(`village = '${escapeSQL(filters.village)}'`)
  }

  // Administrative filters
  if (filters.authority) {
    conditions.push(`authority = '${escapeSQL(filters.authority)}'`)
  }

  // Multiple status filter
  if (filters.statuses && filters.statuses.length > 0) {
    const statusList = filters.statuses.map(s => `'${escapeSQL(s)}'`).join(', ')
    conditions.push(`status IN (${statusList})`)
  }

  // Identifier filters
  if (filters.tpsName) {
    conditions.push(`tps_name ILIKE '%${escapeSQL(filters.tpsName)}%'`)
  }
  if (filters.tpsNo) {
    conditions.push(`tps_no = '${escapeSQL(filters.tpsNo)}'`)
  }
  if (filters.fpNo) {
    conditions.push(`fp_no = '${escapeSQL(filters.fpNo)}'`)
  }

  // Numeric range filters
  if (filters.areaMin !== undefined && filters.areaMin > 0) {
    conditions.push(`fp_area_final >= ${filters.areaMin}`)
  }
  if (filters.areaMax !== undefined && filters.areaMax > 0) {
    conditions.push(`fp_area_final <= ${filters.areaMax}`)
  }

  // Text search (searches across multiple fields)
  if (filters.searchText && filters.searchText.trim()) {
    const searchTerm = escapeSQL(filters.searchText.trim())
    conditions.push(
      `(search ILIKE '%${searchTerm}%' OR tps_name ILIKE '%${searchTerm}%' OR fp_no ILIKE '%${searchTerm}%' OR village ILIKE '%${searchTerm}%')`
    )
  }

  // Combine all conditions with AND
  if (conditions.length === 0) {
    return undefined // No filter
  }

  return conditions.join(' AND ')
}

/**
 * Escapes single quotes in SQL strings to prevent SQL injection
 * @param value - The string value to escape
 * @returns Escaped string
 */
function escapeSQL(value: string): string {
  return value.replace(/'/g, "''")
}

/**
 * Gets a human-readable description of the active filters
 * @param filters - The current filter state
 * @returns Array of filter descriptions
 */
export function getActiveFilterDescriptions(filters: FilterState): string[] {
  const descriptions: string[] = []

  if (filters.state) descriptions.push(`State: ${filters.state}`)
  if (filters.district) descriptions.push(`District: ${filters.district}`)
  if (filters.city) descriptions.push(`City: ${filters.city}`)
  if (filters.village) descriptions.push(`Village: ${filters.village}`)
  if (filters.authority) descriptions.push(`Authority: ${filters.authority}`)
  if (filters.statuses && filters.statuses.length > 0) {
    descriptions.push(`Status: ${filters.statuses.join(', ')}`)
  }
  if (filters.tpsName) descriptions.push(`TPS Name: ${filters.tpsName}`)
  if (filters.tpsNo) descriptions.push(`TPS No: ${filters.tpsNo}`)
  if (filters.fpNo) descriptions.push(`FP No: ${filters.fpNo}`)
  if (filters.areaMin !== undefined && filters.areaMin > 0) {
    descriptions.push(`Min Area: ${filters.areaMin} sq m`)
  }
  if (filters.areaMax !== undefined && filters.areaMax > 0) {
    descriptions.push(`Max Area: ${filters.areaMax} sq m`)
  }
  if (filters.searchText) descriptions.push(`Search: "${filters.searchText}"`)

  return descriptions
}
