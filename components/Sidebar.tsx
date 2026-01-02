'use client'

import { useState } from 'react'
import { Layers, MapPin, Search, Settings, Download, Info, X, Filter } from 'lucide-react'
import FilterPanel from './FilterPanel'

interface SidebarProps {
  onLoadData: (layerName: string, bbox?: number[]) => Promise<number>
  selectedFeature: any
  onClose?: () => void
  onFilterChange?: (cqlFilter?: string) => void
}

export default function Sidebar({ onLoadData, selectedFeature, onClose, onFilterChange }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<'layers' | 'filters' | 'search' | 'info'>('layers')
  const [bbox, setBbox] = useState('')
  const [loading, setLoading] = useState(false)
  const [featureCount, setFeatureCount] = useState<number | null>(null)

  const predefinedAreas = [
    { name: 'Naroda', bbox: [72.65, 23.05, 72.70, 23.10] },
    { name: 'Vadodara', bbox: [73.15, 22.28, 73.25, 22.35] },
    { name: 'Ahmedabad Central', bbox: [72.56, 23.01, 72.62, 23.05] },
  ]

  const handleLoadData = async (layerName: string) => {
    setLoading(true)
    
    let bboxArray: number[] | undefined
    if (bbox) {
      bboxArray = bbox.split(',').map(Number)
    }

    try {
      const count = await onLoadData(layerName, bboxArray)
      setFeatureCount(count)
    } finally {
      setLoading(false)
    }
  }

  const handlePredefinedArea = async (area: typeof predefinedAreas[0], layerName: string) => {
    setBbox(area.bbox.join(','))
    setLoading(true)
    
    try {
      const count = await onLoadData(layerName, area.bbox)
      setFeatureCount(count)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full bg-white shadow-2xl flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">CTPVD Viewer</h2>
            <p className="text-xs text-blue-100">Gujarat Town Planning</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden text-white hover:bg-blue-800 p-2 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        <button
          onClick={() => setActiveTab('layers')}
          className={`flex-1 px-3 py-3 text-sm font-medium transition-colors ${
            activeTab === 'layers'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Layers className="w-4 h-4 mx-auto mb-1" />
          Layers
        </button>
        <button
          onClick={() => setActiveTab('filters')}
          className={`flex-1 px-3 py-3 text-sm font-medium transition-colors ${
            activeTab === 'filters'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Filter className="w-4 h-4 mx-auto mb-1" />
          Filters
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`flex-1 px-3 py-3 text-sm font-medium transition-colors ${
            activeTab === 'search'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Search className="w-4 h-4 mx-auto mb-1" />
          Search
        </button>
        <button
          onClick={() => setActiveTab('info')}
          className={`flex-1 px-3 py-3 text-sm font-medium transition-colors ${
            activeTab === 'info'
              ? 'bg-white border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Info className="w-4 h-4 mx-auto mb-1" />
          Info
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'layers' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Available Layers</h3>
              
              {/* Final Plots Layer */}
              <div className="bg-gray-50 rounded-lg p-4 mb-3 border border-gray-200 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-red-500 bg-red-100"></div>
                    <span className="font-medium text-sm">Final Plot Boundaries</span>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mb-3">
                  Individual property plot boundaries after town planning scheme
                </p>
                <button
                  onClick={() => handleLoadData('final_plots')}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Loading...' : 'Toggle Layer'}
                </button>
              </div>

              {/* TPS Boundary Layer */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-pink-500 border-dashed"></div>
                    <span className="font-medium text-sm">TPS Boundaries</span>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mb-3">
                  Town Planning Scheme boundary demarcations
                </p>
                <button
                  onClick={() => handleLoadData('tps_boundary')}
                  disabled={loading}
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white py-2 px-4 rounded-lg text-sm font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Loading...' : 'Toggle Layer'}
                </button>
              </div>
            </div>

            {featureCount !== null && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-800">
                  ✓ Loaded <strong>{featureCount}</strong> features
                </p>
              </div>
            )}

            {/* Bounding Box Input */}
            <div className="pt-4 border-t border-gray-200">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Filter by Area (Optional)
              </label>
              <input
                type="text"
                value={bbox}
                onChange={(e) => setBbox(e.target.value)}
                placeholder="minLon,minLat,maxLon,maxLat"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Example: 72.65,23.05,72.70,23.10
              </p>
            </div>

            {/* Quick Areas */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Quick Areas</h4>
              <div className="space-y-2">
                {predefinedAreas.map((area) => (
                  <button
                    key={area.name}
                    onClick={() => handlePredefinedArea(area, 'final_plots')}
                    className="w-full text-left px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm transition-colors flex items-center justify-between group"
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {area.name}
                    </span>
                    <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      Load →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'filters' && (
          <FilterPanel onFilterChange={onFilterChange || (() => {})} />
        )}

        {activeTab === 'search' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Search Location
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter plot number, TP scheme name..."
                  className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                🔍 Search functionality coming soon
              </p>
            </div>
          </div>
        )}

        {activeTab === 'info' && (
          <div className="space-y-4">
            {selectedFeature ? (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Selected Feature
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <dl className="space-y-2">
                    {Object.entries(selectedFeature.getProperties()).map(([key, value]) => {
                      if (key === 'geometry') return null
                      return (
                        <div key={key} className="flex justify-between text-sm">
                          <dt className="font-medium text-gray-600">{key}:</dt>
                          <dd className="text-gray-900">{String(value)}</dd>
                        </div>
                      )
                    })}
                  </dl>
                </div>

                <button className="w-full mt-3 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Download Feature Data
                </button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Info className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">Click on a feature on the map to view details</p>
              </div>
            )}

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">About</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                This is an advanced map viewer for Gujarat's Town Planning & Valuation Department (CTPVD) cadastral data.
                View final plot boundaries, TPS scheme boundaries, and other planning data.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
