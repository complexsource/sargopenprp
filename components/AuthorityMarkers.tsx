'use client'

import { useEffect, useState } from 'react'
import { Feature } from 'ol'
import { Point } from 'ol/geom'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { Style, Icon } from 'ol/style'
import { fromLonLat } from 'ol/proj'

export interface AuthorityData {
  authority: string
  count: number
  center: [number, number]
  tpsList: TPSInfo[]
}

export interface TPSInfo {
  gid: number
  tps_name: string
  tps_no: string
  village: string
  city: string
  district: string
  state: string
  status: string
  tps_id: number
  epsg_code: string
  coordinates: [number, number]
  bbox: string
}

interface AuthorityMarkersProps {
  map: any // OpenLayers Map instance
  onMarkerClick: (authority: AuthorityData) => void
}

export default function AuthorityMarkers({ map, onMarkerClick }: AuthorityMarkersProps) {
  const [authorities, setAuthorities] = useState<AuthorityData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAuthorities() {
      try {
        const response = await fetch('/api/authorities')
        if (response.ok) {
          const data = await response.json()
          setAuthorities(data.authorities)
        }
      } catch (error) {
        console.error('Failed to fetch authorities:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAuthorities()
  }, [])

  useEffect(() => {
    if (!map || authorities.length === 0) return

    // Create vector source for markers
    const vectorSource = new VectorSource()

    // Create features for each authority
    authorities.forEach((auth) => {
      const feature = new Feature({
        geometry: new Point(auth.center), // Coordinates are already in Web Mercator
        name: auth.authority,
        count: auth.count,
        authorityData: auth
      })

      feature.setStyle(new Style({
        image: new Icon({
          src: 'data:image/svg+xml;utf8,' + encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="11" fill="#22c55e" stroke="white" stroke-width="2"/>
              <path d="M7 10h2v7H7zm4-3h2v10h-2zm4 5h2v5h-2z" fill="white"/>
            </svg>
          `),
          scale: 1.2,
          anchor: [0.5, 0.5]
        })
      }))

      vectorSource.addFeature(feature)
    })

    // Create vector layer
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      zIndex: 1000
    })

    map.addLayer(vectorLayer)

    // Handle click on markers
    map.on('singleclick', (evt: any) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f: any) => f)
      if (feature && feature.get('authorityData')) {
        onMarkerClick(feature.get('authorityData'))
      }
    })

    // Change cursor on hover
    map.on('pointermove', (evt: any) => {
      const feature = map.forEachFeatureAtPixel(evt.pixel, (f: any) => f)
      map.getTargetElement().style.cursor = feature && feature.get('authorityData') ? 'pointer' : 'default'
    })

    return () => {
      map.removeLayer(vectorLayer)
    }
  }, [map, authorities, onMarkerClick])

  return null // This component doesn't render anything visible
}
