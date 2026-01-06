'use client'

import { useState, useEffect } from 'react'
import { Building2, MapPin, Search, ChevronRight } from 'lucide-react'

interface TPSData {
  gid: number
  tps_name: string
  tps_no: string
  village: string
  city: string
  authority: string
  district: string
  state: string
  status: string
  tps_id: number
  coordinates?: [number, number] // Centroid of TPS boundary
}

interface TPSListPanelProps {
  onSelectTPS: (tps: TPSData) => void
}

export default function TPSListPanel({ onSelectTPS }: TPSListPanelProps) {
  const [tpsList, setTpsList] = useState<TPSData[]>([])
  const [filteredList, setFilteredList] = useState<TPSData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState('')
  const [cities, setCities] = useState<string[]>([])

  useEffect(() => {
    async function fetchTPSList() {
      try {
        setLoading(true)
        // Fetch all TPS boundaries
        const response = await fetch('/api/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ctp:tps_boundary&outputFormat=application/json&count=1000')

        if (response.ok) {
          const data = await response.json()
          const tpsData: TPSData[] = data.features.map((feature: any) => ({
            ...feature.properties,
            coordinates: feature.geometry?.coordinates?.[0]?.[0]?.[0] // Get first coordinate as centroid approximation
          }))

          setTpsList(tpsData)
          setFilteredList(tpsData)

          // Extract unique cities
          const uniqueCities = Array.from(new Set(tpsData.map(t => t.city))).sort()
          setCities(uniqueCities)
        }
      } catch (error) {
        console.error('Failed to fetch TPS list:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTPSList()
  }, [])

  useEffect(() => {
    let filtered = tpsList

    // Filter by city
    if (selectedCity) {
      filtered = filtered.filter(t => t.city === selectedCity)
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(t =>
        t.tps_name.toLowerCase().includes(term) ||
        t.village.toLowerCase().includes(term) ||
        t.tps_no.includes(term) ||
        t.city.toLowerCase().includes(term)
      )
    }

    setFilteredList(filtered)
  }, [searchTerm, selectedCity, tpsList])

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Building2 className="w-6 h-6 text-green-600" />
          Town Planning Schemes
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          {filteredList.length} TPS found across Gujarat
        </p>
      </div>

      {/* Search and Filter */}
      <div className="p-4 space-y-3 border-b">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search TPS name, village, number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>

        {/* City Filter */}
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="">All Cities</option>
          {cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* TPS List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading TPS data...</div>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">No TPS found</div>
          </div>
        ) : (
          <div className="divide-y">
            {filteredList.map((tps) => (
              <button
                key={tps.gid}
                onClick={() => onSelectTPS(tps)}
                className="w-full p-4 text-left hover:bg-green-50 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                      {tps.tps_name}
                    </h3>
                    <div className="mt-1 space-y-1">
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {tps.village}, {tps.city}
                      </p>
                      <div className="flex gap-3 text-xs text-gray-500">
                        <span>TPS No: {tps.tps_no}</span>
                        <span>•</span>
                        <span>{tps.authority}</span>
                        <span>•</span>
                        <span className={`font-medium ${
                          tps.status === 'Final' ? 'text-green-600' :
                          tps.status === 'Preliminary' ? 'text-yellow-600' :
                          'text-gray-600'
                        }`}>
                          {tps.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
