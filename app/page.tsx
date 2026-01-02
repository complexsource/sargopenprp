'use client'

import { useState, useRef, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { Menu, X } from 'lucide-react'
import MapViewer, { type MapViewerRef } from '@/components/MapViewer'

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedFeature, setSelectedFeature] = useState<any>(null)
  const [isMounted, setIsMounted] = useState(false)
  const mapRef = useRef<MapViewerRef>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleLoadData = async (layerName: string, bbox?: number[]) => {
    console.log('handleLoadData called:', layerName, bbox)
    console.log('mapRef.current:', mapRef.current)
    if (mapRef.current) {
      const result = await mapRef.current.loadWFSData(layerName, bbox)
      console.log('Data loaded:', result, 'features')
      return result
    }
    console.log('mapRef.current is null')
    return 0
  }

  const handleFeatureClick = (feature: any) => {
    setSelectedFeature(feature)
  }

  const handleFilterChange = (cqlFilter?: string) => {
    console.log('Filter changed:', cqlFilter)
    if (mapRef.current) {
      // Apply filter to the final_plots layer
      mapRef.current.updateLayerFilter('final_plots', cqlFilter)
    }
  }

  if (!isMounted) {
    return null
  }

  return (
    <main className="flex h-screen overflow-hidden bg-gray-100">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-white p-3 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
      >
        {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:relative
          inset-y-0 left-0
          z-40
          w-80 lg:w-96
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <Sidebar
          onLoadData={handleLoadData}
          selectedFeature={selectedFeature}
          onClose={() => setSidebarOpen(false)}
          onFilterChange={handleFilterChange}
        />
      </aside>

      {/* Map Container */}
      <div className="flex-1 relative">
        <div className="w-full h-full">
          <MapViewer
            ref={mapRef}
            center={[72.68, 23.08]}
            zoom={13}
            onFeatureClick={handleFeatureClick}
          />
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
          <h3 className="font-semibold text-sm mb-3 text-gray-700">Legend</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 border-2 border-red-500 bg-red-100"></div>
              <span className="text-gray-600">Final Plot Boundary</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 border-2 border-pink-500 border-dashed"></div>
              <span className="text-gray-600">TPS Boundary</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 bg-gray-200"></div>
              <span className="text-gray-600">Base Map (OSM)</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Data source: Gujarat TPVD via WFS
            </p>
          </div>
        </div>

        {/* Coordinates Display */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg px-4 py-2 text-sm font-mono text-gray-600">
          <span className="text-gray-400">Click map to see coordinates</span>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </main>
  )
}
