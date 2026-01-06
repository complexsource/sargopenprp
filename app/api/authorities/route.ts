import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Fetch all TPS boundaries to group by authority
    const geoserverUrl = 'http://tpvd.openprp.in:80/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ctp:tps_boundary&outputFormat=application/json&count=10000'

    const response = await fetch(geoserverUrl, {
      signal: AbortSignal.timeout(30000),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()

    // Group TPS by authority and calculate centroid for each authority
    const authorityMap = new Map<string, {
      authority: string
      tpsList: any[]
      center: [number, number] | null
      count: number
    }>()

    data.features.forEach((feature: any) => {
      const props = feature.properties
      const authority = props.authority || 'Unknown'

      if (!authorityMap.has(authority)) {
        authorityMap.set(authority, {
          authority,
          tpsList: [],
          center: null,
          count: 0
        })
      }

      const authData = authorityMap.get(authority)!

      // Calculate bbox from geometry to get center
      const coords = feature.geometry?.coordinates?.[0]?.[0]
      if (coords && coords.length > 0) {
        // Get approximate center of the polygon
        const firstCoord = coords[0]

        authData.tpsList.push({
          gid: props.gid,
          tps_name: props.tps_name,
          tps_no: props.tps_no,
          village: props.village,
          city: props.city,
          district: props.district,
          state: props.state,
          status: props.status,
          tps_id: props.tps_id,
          epsg_code: props.epsg_code,
          // Store first coordinate as reference point
          coordinates: firstCoord,
          // Calculate BBOX for this TPS
          bbox: calculateBBOX(coords)
        })

        // Update authority center (use first TPS coordinate as approximation)
        if (!authData.center) {
          authData.center = firstCoord
        }
      }

      authData.count = authData.tpsList.length
    })

    // Convert map to array
    const authorities = Array.from(authorityMap.values())
      .filter(auth => auth.center !== null)
      .map(auth => ({
        authority: auth.authority,
        count: auth.count,
        center: auth.center,
        tpsList: auth.tpsList.sort((a, b) => a.tps_name.localeCompare(b.tps_name))
      }))

    return NextResponse.json({ authorities })

  } catch (error) {
    console.error('[Authorities API] Fatal error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch authorities' },
      { status: 500 }
    )
  }
}

function calculateBBOX(coords: number[][]): string {
  let minX = Infinity, minY = Infinity
  let maxX = -Infinity, maxY = -Infinity

  coords.forEach(([x, y]) => {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  })

  // Return bbox in format: BOX(minX minY, maxX maxY)
  return `BOX(${minX} ${minY},${maxX} ${maxY})`
}
