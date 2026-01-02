import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    // Forward all query parameters to the GeoServer WMS
    const geoserverUrl = `http://tpvd.openprp.in:80/geoserver/wms?${searchParams.toString()}`

    console.log('[WMS Proxy] Request:', geoserverUrl)

    const response = await fetch(geoserverUrl, {
      headers: {
        'Accept': 'image/png,image/*,application/json',
      },
      signal: AbortSignal.timeout(30000), // 30 second timeout
    })

    console.log('[WMS Proxy] Response status:', response.status, response.statusText)
    console.log('[WMS Proxy] Content-Type:', response.headers.get('content-type'))

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[WMS Proxy] Error response:', errorText)
      throw new Error(`GeoServer WMS returned ${response.status}: ${response.statusText}`)
    }

    // Get the content type from the response
    const contentType = response.headers.get('content-type') || 'image/png'

    // Check if it's JSON (GetFeatureInfo response) or image
    if (contentType.includes('application/json')) {
      const jsonData = await response.json()
      console.log('[WMS Proxy] JSON response features:', jsonData.features?.length || 0)
      return NextResponse.json(jsonData, {
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      })
    }

    // Get the image data
    const imageBuffer = await response.arrayBuffer()
    console.log('[WMS Proxy] Image size:', imageBuffer.byteLength, 'bytes')

    // Return the image with proper headers
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (error) {
    console.error('[WMS Proxy] Fatal error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch WMS data' },
      { status: 500 }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
