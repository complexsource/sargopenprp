import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    // Fetch all TPS boundaries to extract unique filter values
    const geoserverUrl = 'http://tpvd.openprp.in:80/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeName=ctp:tps_boundary&outputFormat=application/json&count=10000'

    const response = await fetch(geoserverUrl, {
      signal: AbortSignal.timeout(30000),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()

    // Extract unique values for each filter field
    const states = new Set<string>()
    const districts = new Set<string>()
    const cities = new Set<string>()
    const villages = new Set<string>()
    const authorities = new Set<string>()
    const statuses = new Set<string>()

    data.features.forEach((feature: any) => {
      const props = feature.properties
      if (props.state) states.add(props.state)
      if (props.district) districts.add(props.district)
      if (props.city) cities.add(props.city)
      if (props.village) villages.add(props.village)
      if (props.authority) authorities.add(props.authority)
      if (props.status) statuses.add(props.status)
    })

    return NextResponse.json({
      states: Array.from(states).sort(),
      districts: Array.from(districts).sort(),
      cities: Array.from(cities).sort(),
      villages: Array.from(villages).sort(),
      authorities: Array.from(authorities).sort(),
      statuses: Array.from(statuses).sort(),
    })

  } catch (error) {
    console.error('[Filter Options API] Fatal error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch filter options' },
      { status: 500 }
    )
  }
}
