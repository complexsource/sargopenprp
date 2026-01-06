'use client'

import { useState, useRef, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import MapViewer, { type MapViewerRef } from '@/components/MapViewer'
import AuthorityPopup from '@/components/AuthorityPopup'
import Sidebar from '@/components/Sidebar'
import type { AuthorityData, TPSInfo } from '@/components/AuthorityMarkers'

type ViewLevel = 'overview' | 'tps-detail'

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false) // Closed by default on overview
  const [selectedFeature, setSelectedFeature] = useState<any>(null)
  const [isMounted, setIsMounted] = useState(false)
  const [viewLevel, setViewLevel] = useState<ViewLevel>('overview')
  const [selectedAuthority, setSelectedAuthority] = useState<AuthorityData | null>(null)
  const [selectedTPS, setSelectedTPS] = useState<TPSInfo | null>(null)
  const [mapCenter, setMapCenter] = useState<[number, number]>([72.5, 22.5])
  const [mapZoom, setMapZoom] = useState(7)
  const [showAuthorityPopup, setShowAuthorityPopup] = useState(false)
  const mapRef = useRef<MapViewerRef>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleLoadData = async (layerName: string, bbox?: number[]) => {
    if (mapRef.current) {
      const result = await mapRef.current.loadWFSData(layerName, bbox)
      return result
    }
    return 0
  }

  const handleFeatureClick = (feature: any) => {
    setSelectedFeature(feature)
  }

  const handleFilterChange = (cqlFilter?: string) => {
    if (mapRef.current) {
      mapRef.current.updateLayerFilter('final_plots', cqlFilter)
    }
  }

  const handleAuthorityMarkerClick = (authority: AuthorityData) => {
    console.log('Authority clicked:', authority)
    setSelectedAuthority(authority)
    setShowAuthorityPopup(true)
  }

  const handleTPSClick = (tps: TPSInfo) => {
    console.log('TPS clicked:', tps)
    setSelectedTPS(tps)
    setSelectedAuthority(null)
    setShowAuthorityPopup(false)
    setViewLevel('tps-detail')
    setSidebarOpen(true)

    // Parse BBOX and zoom to TPS extent
    // BBOX format: BOX(minX minY,maxX maxY)
    const bboxMatch = tps.bbox.match(/BOX\(([^ ]+) ([^,]+),([^ ]+) ([^)]+)\)/)
    if (bboxMatch) {
      const minX = parseFloat(bboxMatch[1])
      const minY = parseFloat(bboxMatch[2])
      const maxX = parseFloat(bboxMatch[3])
      const maxY = parseFloat(bboxMatch[4])

      // Calculate center
      const centerX = (minX + maxX) / 2
      const centerY = (minY + maxY) / 2

      // Coordinates are already in Web Mercator (EPSG:3857)
      setMapCenter([centerX, centerY])
      setMapZoom(14) // Zoom to TPS level
    }
  }

  const handleCloseAuthorityPopup = () => {
    setShowAuthorityPopup(false)
    setSelectedAuthority(null)
  }

  if (!isMounted) {
    return null
  }

  return (
    <main className="flex h-screen overflow-hidden bg-gray-100">
      {/* Mobile Menu Button - Only show in detail view */}
      {viewLevel === 'tps-detail' && (
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden fixed top-4 left-4 z-50 bg-white p-3 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      )}

      {/* Sidebar - Only show in TPS detail view */}
      {viewLevel === 'tps-detail' && (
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
          <div className="h-full flex flex-col bg-white">
            {/* TPS Info Header */}
            {selectedTPS && (
              <div className="px-4 py-3 bg-green-50 border-b">
                <h2 className="font-bold text-gray-900">{selectedTPS.tps_name}</h2>
                <p className="text-sm text-gray-600">{selectedTPS.village}, {selectedTPS.city}</p>
                <p className="text-xs text-gray-500 mt-1">TPS No: {selectedTPS.tps_no}</p>
              </div>
            )}

            {/* Detail View Sidebar */}
            <div className="flex-1 overflow-hidden">
              <Sidebar
                onLoadData={handleLoadData}
                selectedFeature={selectedFeature}
                onClose={() => setSidebarOpen(false)}
                onFilterChange={handleFilterChange}
              />
            </div>
          </div>
        </aside>
      )}

      {/* Map Container */}
      <div className="flex-1 relative">
        <div className="w-full h-full">
          <MapViewer
            ref={mapRef}
            center={mapCenter}
            zoom={mapZoom}
            onFeatureClick={handleFeatureClick}
            onAuthorityMarkerClick={handleAuthorityMarkerClick}
            viewLevel={viewLevel}
          />
        </div>

        {/* Authority Popup - Positioned on map */}
        {showAuthorityPopup && selectedAuthority && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
            <AuthorityPopup
              authority={selectedAuthority}
              onClose={handleCloseAuthorityPopup}
              onTPSClick={handleTPSClick}
            />
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
          <h3 className="font-semibold text-sm mb-3 text-gray-700">Legend</h3>
          <div className="space-y-2 text-sm">
            {viewLevel === 'overview' ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-xs">🏛️</span>
                  </div>
                  <span className="text-gray-600">Authority Marker</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-4 border-2 border-red-500"></div>
                  <span className="text-gray-600">TPS Boundary</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-4 border-2 border-red-500 bg-red-100"></div>
                  <span className="text-gray-600">Final Plot Boundary</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-4 border-2 border-pink-500 border-dashed"></div>
                  <span className="text-gray-600">TPS Boundary</span>
                </div>
              </>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Data source: Gujarat TPVD
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && viewLevel === 'tps-detail' && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </main>
  )
}
