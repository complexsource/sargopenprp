'use client'

import { useEffect, useRef, useState, forwardRef, useImperativeHandle, useCallback } from 'react'
import Map from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import OSM from 'ol/source/OSM'
import TileWMS from 'ol/source/TileWMS'
import { defaults as defaultControls, ScaleLine, FullScreen } from 'ol/control'
import { defaults as defaultInteractions } from 'ol/interaction'
import { fromLonLat } from 'ol/proj'
import Overlay from 'ol/Overlay'
import AuthorityMarkers from './AuthorityMarkers'
import type { AuthorityData } from './AuthorityMarkers'
import 'ol/ol.css'

type ViewLevel = 'overview' | 'tps-detail'

interface MapViewerProps {
  center?: [number, number]
  zoom?: number
  onFeatureClick?: (feature: any) => void
  onAuthorityMarkerClick?: (authority: AuthorityData) => void
  viewLevel?: ViewLevel
}

export interface MapViewerRef {
  loadWFSData: (layerName: string, bbox?: number[]) => Promise<number>
  updateLayerFilter: (layerName: string, cqlFilter?: string) => void
}

const MapViewer = forwardRef<MapViewerRef, MapViewerProps>(({
  center = [72.5, 22.5], // Center of Gujarat state
  zoom = 7, // Zoom level to show entire Gujarat state
  onFeatureClick,
  onAuthorityMarkerClick,
  viewLevel = 'overview'
}, ref) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<Map | null>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const popupOverlayRef = useRef<Overlay | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [popupContent, setPopupContent] = useState<any>(null)
  const [popupVisible, setPopupVisible] = useState(false)

  useEffect(() => {
    if (!mapRef.current) return

    // Base map layer (OpenStreetMap)
    const baseLayer = new TileLayer({
      source: new OSM(),
    })

    // WMS layers - much faster than WFS for large datasets
    const wmsUrl = '/api/wms' // We'll create a WMS proxy too

    // Final Plot Boundary WMS Layer - Only visible in TPS detail view
    const plotsLayer = new TileLayer({
      source: new TileWMS({
        url: wmsUrl,
        params: {
          'LAYERS': 'ctp:final_plot_boundary',
          'TILED': true,
          'FORMAT': 'image/png'
        },
        serverType: 'geoserver',
      }),
      visible: viewLevel === 'tps-detail', // Only visible in detail view
      opacity: 1.0,
      properties: {
        name: 'final_plots',
        title: 'Final Plot Boundary'
      }
    })

    // TPS Boundary WMS Layer - Visible in both views with different styles
    const tpsLayer = new TileLayer({
      source: new TileWMS({
        url: wmsUrl,
        params: {
          'LAYERS': 'ctp:tps_boundary',
          'TILED': true,
          'FORMAT': 'image/png'
        },
        serverType: 'geoserver',
      }),
      visible: true, // Always visible
      opacity: viewLevel === 'overview' ? 1.0 : 0.6, // More transparent in detail view
      properties: {
        name: 'tps_boundary',
        title: 'TPS Boundary'
      }
    })

    // Create popup overlay - DISABLE autoPan to prevent zoom issues
    const popupOverlay = new Overlay({
      element: popupRef.current!,
      autoPan: false, // Disabled to prevent zoom issues
      positioning: 'bottom-center', // Position popup above the click point
      offset: [0, -10], // Slight offset from the point
      insertFirst: false, // Don't insert at beginning of overlay collection
    })
    popupOverlayRef.current = popupOverlay

    // Create map with disabled double-click zoom
    const map = new Map({
      target: mapRef.current,
      layers: [baseLayer, plotsLayer, tpsLayer],
      view: new View({
        center: fromLonLat(center),
        zoom: zoom,
        enableRotation: false, // Disable rotation
        constrainResolution: true, // Constrain resolution for smoother zoom
      }),
      interactions: defaultInteractions({
        doubleClickZoom: false, // Disable double-click zoom to prevent accidental zoom
      }),
      controls: defaultControls().extend([
        new ScaleLine(),
        new FullScreen(),
      ]),
      overlays: [popupOverlay],
    })

    mapInstanceRef.current = map

    // Handle click events - Use WMS GetFeatureInfo (only in TPS detail view)
    map.on('singleclick', async (event) => {
      // Only handle plot clicks in TPS detail view
      // In overview mode, AuthorityMarkers component handles clicks
      if (viewLevel !== 'tps-detail') {
        return
      }

      const viewResolution = map.getView().getResolution()!
      const projection = map.getView().getProjection()

      console.log('Map clicked at:', event.coordinate)

      // Get feature info from the final_plot_boundary layer
      const url = (plotsLayer.getSource() as TileWMS).getFeatureInfoUrl(
        event.coordinate,
        viewResolution,
        projection,
        { 'INFO_FORMAT': 'application/json' }
      )

      if (url) {
        try {
          console.log('GetFeatureInfo URL:', url)

          // Use our proxy for GetFeatureInfo too
          const proxyUrl = url.replace('http://tpvd.openprp.in:80/geoserver/wms', '/api/wms')
          console.log('Fetching from proxy:', proxyUrl)

          const response = await fetch(proxyUrl, {
            signal: AbortSignal.timeout(15000) // 15 second timeout for GetFeatureInfo
          })

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }

          const data = await response.json()

          console.log('GetFeatureInfo response:', data)

          if (data.error) {
            console.error('GeoServer error:', data.error)
            setPopupVisible(false)
            popupOverlay.setPosition(undefined)
            return
          }

          if (data.features && data.features.length > 0) {
            const feature = data.features[0]
            console.log('Feature found:', feature.properties)

            setPopupContent(feature.properties)
            setPopupVisible(true)

            // Set popup position without triggering pan
            popupOverlay.setPosition(event.coordinate)

            // Also call the onFeatureClick callback if provided
            if (onFeatureClick) {
              onFeatureClick(feature)
            }
          } else {
            console.log('No features found at click location')
            // No feature found, hide popup
            setPopupVisible(false)
            popupOverlay.setPosition(undefined)
          }
        } catch (error) {
          console.error('Error fetching feature info:', error)
          // Show error message to user
          if (error instanceof Error && error.name === 'TimeoutError') {
            console.error('Request timed out - GeoServer may be slow or unavailable')
          }
          setPopupVisible(false)
          popupOverlay.setPosition(undefined)
        }
      }
    })

    // Always show pointer cursor over the map (WMS layers don't have pixel features)
    map.on('pointermove', () => {
      map.getTargetElement().style.cursor = 'pointer'
    })

    // Cleanup
    return () => {
      map.setTarget(undefined)
    }
  }, [center, zoom, onFeatureClick, viewLevel])

  // Function to toggle layer visibility (WMS layers load automatically)
  const loadWFSData = useCallback(async (layerName: string, bbox?: number[]) => {
    setLoading(true)
    setError(null)

    try {
      if (mapInstanceRef.current) {
        const layers = mapInstanceRef.current.getLayers().getArray()
        const targetLayer = layers.find(
          (layer) => layer.get('name') === layerName
        ) as TileLayer<TileWMS>

        if (targetLayer) {
          // Toggle layer visibility
          const isVisible = targetLayer.getVisible()
          targetLayer.setVisible(!isVisible)

          console.log(`Layer ${layerName} visibility:`, !isVisible)

          // If turning on and bbox is provided, you could update the layer extent
          // For now, WMS will automatically load tiles for the current viewport

          // Give a small delay to simulate loading
          await new Promise(resolve => setTimeout(resolve, 500))

          setLoading(false)
          return !isVisible ? 1 : 0 // Return 1 if layer is now visible
        }
      }

      setLoading(false)
      return 0

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
      setLoading(false)
      return 0
    }
  }, [])

  // Function to update layer filter using CQL_FILTER
  const updateLayerFilter = useCallback((layerName: string, cqlFilter?: string) => {
    if (!mapInstanceRef.current) return

    const layers = mapInstanceRef.current.getLayers().getArray()
    const targetLayer = layers.find(
      (layer) => layer.get('name') === layerName
    ) as TileLayer<TileWMS>

    if (targetLayer) {
      const source = targetLayer.getSource() as TileWMS
      const params = source.getParams()

      if (cqlFilter) {
        // Apply CQL filter
        source.updateParams({
          ...params,
          CQL_FILTER: cqlFilter,
          // Force refresh by changing cache-busting parameter
          _dc: Date.now().toString()
        })
        console.log('Applied CQL_FILTER to', layerName, ':', cqlFilter)
      } else {
        // Remove filter
        const { CQL_FILTER, _dc, ...remainingParams } = params
        source.updateParams({
          ...remainingParams,
          _dc: Date.now().toString()
        })
        console.log('Removed CQL_FILTER from', layerName)
      }
    }
  }, [])

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    loadWFSData,
    updateLayerFilter
  }), [loadWFSData, updateLayerFilter])

  const closePopup = () => {
    setPopupVisible(false)
    if (popupOverlayRef.current) {
      popupOverlayRef.current.setPosition(undefined)
    }
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />

      {/* Authority Markers - Only in overview mode */}
      {viewLevel === 'overview' && mapInstanceRef.current && onAuthorityMarkerClick && (
        <AuthorityMarkers
          map={mapInstanceRef.current}
          onMarkerClick={onAuthorityMarkerClick}
        />
      )}

      {/* Popup for feature info */}
      <div
        ref={popupRef}
        className={`bg-white rounded-lg shadow-xl border-2 border-blue-500 p-4 min-w-[300px] max-w-[400px] ${
          popupVisible ? 'block' : 'hidden'
        }`}
        style={{
          zIndex: 1000,
          pointerEvents: 'auto',
          cursor: 'default'
        }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={(e) => {
            e.stopPropagation()
            closePopup()
          }}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 z-10"
          title="Close"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {popupContent && (
          <div className="pr-6">
            <h3 className="text-lg font-bold mb-3 text-blue-900 border-b-2 border-blue-200 pb-2">Plot Details</h3>
            <div className="space-y-2 text-sm max-h-[400px] overflow-y-auto">
              {Object.entries(popupContent).map(([key, value]) => {
                // Skip geometry and null values
                if (key === 'the_geom' || key === 'boundedBy' || value === null) return null

                // Format the key name
                const formattedKey = key
                  .split('_')
                  .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(' ')

                return (
                  <div key={key} className="flex justify-between gap-4 border-b border-gray-100 pb-1">
                    <span className="font-semibold text-gray-700 whitespace-nowrap">{formattedKey}:</span>
                    <span className="text-gray-900 text-right">{String(value)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {loading && (
        <div className="absolute top-4 right-4 bg-white px-4 py-2 rounded-lg shadow-lg">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm font-medium">Loading data...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute top-4 right-4 bg-red-50 border border-red-200 px-4 py-2 rounded-lg shadow-lg max-w-md">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}
    </div>
  )
})

MapViewer.displayName = 'MapViewer'

export default MapViewer
