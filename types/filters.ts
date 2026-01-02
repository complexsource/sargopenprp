export interface FilterState {
  // Location filters (hierarchical)
  state?: string
  district?: string
  city?: string
  village?: string

  // Administrative filters
  authority?: string
  statuses?: string[]  // Multiple statuses can be selected

  // Identifier filters
  tpsName?: string
  tpsNo?: string
  fpNo?: string

  // Numeric filters
  areaMin?: number
  areaMax?: number

  // Text search (searches across multiple fields)
  searchText?: string
}

export interface FilterOptions {
  states: string[]
  districts: string[]
  cities: string[]
  villages: string[]
  authorities: string[]
  statuses: string[]
}
