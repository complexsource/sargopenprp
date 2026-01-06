'use client'

import { useState, useEffect } from 'react'
import { Filter, X, Search, MapPin, Building2, FileText, Maximize2 } from 'lucide-react'
import { FilterState, FilterOptions, buildCQLFilter, getActiveFilterDescriptions } from '@/utils/cqlFilterBuilder'

interface FilterPanelProps {
  onFilterChange: (cqlFilter?: string) => void
}

export default function FilterPanel({ onFilterChange }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterState>({})
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    states: [],
    districts: [],
    cities: [],
    villages: [],
    authorities: [],
    statuses: []
  })
  const [loading, setLoading] = useState(true)
  const [expandedSections, setExpandedSections] = useState({
    location: true,
    administrative: true,
    identifiers: false,
    area: false,
    search: true
  })

  // Fetch filter options from API
  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        setLoading(true)
        const response = await fetch('/api/filter-options')
        if (response.ok) {
          const data = await response.json()
          setFilterOptions(data)
        }
      } catch (error) {
        console.error('Failed to fetch filter options:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFilterOptions()
  }, [])

  // Debounce filter application
  useEffect(() => {
    const timer = setTimeout(() => {
      const cqlFilter = buildCQLFilter(filters)
      console.log('Applying CQL Filter:', cqlFilter)
      onFilterChange(cqlFilter)
    }, 500) // 500ms debounce

    return () => clearTimeout(timer)
  }, [filters, onFilterChange])

  const handleClearAll = () => {
    setFilters({})
  }

  const handleStatusToggle = (status: string) => {
    setFilters((prev: FilterState) => {
      const currentStatuses = prev.statuses || []
      const newStatuses = currentStatuses.includes(status)
        ? currentStatuses.filter((s: string) => s !== status)
        : [...currentStatuses, status]

      return {
        ...prev,
        statuses: newStatuses.length > 0 ? newStatuses : undefined
      }
    })
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const activeFilterCount = getActiveFilterDescriptions(filters).length

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
          <Filter className="w-5 h-5 text-blue-600" />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
              {activeFilterCount}
            </span>
          )}
        </h3>
        {activeFilterCount > 0 && (
          <button
            onClick={handleClearAll}
            className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Global Search */}
      <div className="space-y-2">
        <button
          onClick={() => toggleSection('search')}
          className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          <span className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Global Search
          </span>
          <span className={`transform transition-transform ${expandedSections.search ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>

        {expandedSections.search && (
          <div className="relative">
            <input
              type="text"
              placeholder="Search TPS name, FP no, village..."
              value={filters.searchText || ''}
              onChange={(e) => setFilters((prev: FilterState) => ({
                ...prev,
                searchText: e.target.value || undefined
              }))}
              className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 pt-4" />

      {/* Location Filters */}
      <div className="space-y-2">
        <button
          onClick={() => toggleSection('location')}
          className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          <span className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Location
          </span>
          <span className={`transform transition-transform ${expandedSections.location ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>

        {expandedSections.location && (
          <div className="space-y-3 pl-6">
            {/* State */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">State</label>
              <select
                value={filters.state || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  state: e.target.value || undefined,
                  district: undefined, // Reset dependent filters
                  city: undefined,
                  village: undefined
                }))}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">All States</option>
                {filterOptions.states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* District */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">District</label>
              <select
                value={filters.district || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  district: e.target.value || undefined,
                  city: undefined, // Reset dependent filters
                  village: undefined
                }))}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">All Districts</option>
                {filterOptions.districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>

            {/* City */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">City</label>
              <select
                value={filters.city || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  city: e.target.value || undefined,
                  village: undefined // Reset dependent filter
                }))}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">All Cities</option>
                {filterOptions.cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {/* Village */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Village</label>
              <select
                value={filters.village || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  village: e.target.value || undefined
                }))}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">All Villages</option>
                {filterOptions.villages.map(village => (
                  <option key={village} value={village}>{village}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200" />

      {/* Administrative Filters */}
      <div className="space-y-2">
        <button
          onClick={() => toggleSection('administrative')}
          className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          <span className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Administrative
          </span>
          <span className={`transform transition-transform ${expandedSections.administrative ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>

        {expandedSections.administrative && (
          <div className="space-y-3 pl-6">
            {/* Authority */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Authority</label>
              <select
                value={filters.authority || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  authority: e.target.value || undefined
                }))}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">All Authorities</option>
                {filterOptions.authorities.map(authority => (
                  <option key={authority} value={authority}>{authority}</option>
                ))}
              </select>
            </div>

            {/* Status (Multiple Select) */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Status</label>
              <div className="space-y-2">
                {filterOptions.statuses.map(status => (
                  <label key={status} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.statuses?.includes(status) || false}
                      onChange={() => handleStatusToggle(status)}
                      disabled={loading}
                      className="rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <span className="text-sm text-gray-700">{status}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200" />

      {/* Identifier Filters */}
      <div className="space-y-2">
        <button
          onClick={() => toggleSection('identifiers')}
          className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          <span className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Identifiers
          </span>
          <span className={`transform transition-transform ${expandedSections.identifiers ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>

        {expandedSections.identifiers && (
          <div className="space-y-3 pl-6">
            {/* TPS Name */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">TPS Name</label>
              <input
                type="text"
                placeholder="e.g., Naroda_North_97"
                value={filters.tpsName || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  tpsName: e.target.value || undefined
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* TPS Number */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">TPS Number</label>
              <input
                type="text"
                placeholder="e.g., 97"
                value={filters.tpsNo || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  tpsNo: e.target.value || undefined
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* FP Number */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">FP Number</label>
              <input
                type="text"
                placeholder="e.g., 28"
                value={filters.fpNo || ''}
                onChange={(e) => setFilters((prev: FilterState) => ({
                  ...prev,
                  fpNo: e.target.value || undefined
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200" />

      {/* Area Range Filter */}
      <div className="space-y-2">
        <button
          onClick={() => toggleSection('area')}
          className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          <span className="flex items-center gap-2">
            <Maximize2 className="w-4 h-4" />
            Area Range
          </span>
          <span className={`transform transition-transform ${expandedSections.area ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>

        {expandedSections.area && (
          <div className="space-y-3 pl-6">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-600">Area (sq m)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.areaMin || ''}
                  onChange={(e) => setFilters((prev: FilterState) => ({
                    ...prev,
                    areaMin: e.target.value ? Number(e.target.value) : undefined
                  }))}
                  className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.areaMax || ''}
                  onChange={(e) => setFilters((prev: FilterState) => ({
                    ...prev,
                    areaMax: e.target.value ? Number(e.target.value) : undefined
                  }))}
                  className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
          <p className="text-sm text-blue-800 font-semibold">
            Active Filters ({activeFilterCount}):
          </p>
          <div className="flex flex-wrap gap-2">
            {getActiveFilterDescriptions(filters).map((desc, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
              >
                {desc}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
