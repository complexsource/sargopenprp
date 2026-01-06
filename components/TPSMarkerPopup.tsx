'use client'

interface TPSMarkerPopupProps {
  properties: {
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
    tp_name: string
    show_hide: number
    dxf_access: number
    epsg_code: string
  }
  onClose: () => void
}

export default function TPSMarkerPopup({ properties, onClose }: TPSMarkerPopupProps) {
  return (
    <div className="bg-white rounded-lg shadow-xl border-2 border-green-500 p-4 min-w-[320px] max-w-[400px]">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-bold text-gray-900">{properties.tps_name}</h3>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          ✕
        </button>
      </div>

      <div className="space-y-2 text-sm">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="font-semibold text-gray-700">TPS No:</span>
            <p className="text-gray-900">{properties.tps_no}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-700">TPS ID:</span>
            <p className="text-gray-900">{properties.tps_id}</p>
          </div>
        </div>

        <div className="border-t pt-2">
          <span className="font-semibold text-gray-700">Location:</span>
          <p className="text-gray-900">
            {properties.village}, {properties.city}
          </p>
          <p className="text-gray-600 text-xs">
            {properties.district}, {properties.state}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t pt-2">
          <div>
            <span className="font-semibold text-gray-700">Authority:</span>
            <p className="text-gray-900">{properties.authority}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-700">Status:</span>
            <p className={`font-medium ${
              properties.status === 'Final' ? 'text-green-600' :
              properties.status === 'Preliminary' ? 'text-yellow-600' :
              'text-gray-600'
            }`}>
              {properties.status}
            </p>
          </div>
        </div>

        {properties.dxf_access === 1 && (
          <div className="bg-blue-50 border border-blue-200 rounded p-2 mt-2">
            <p className="text-xs text-blue-800">
              📥 DXF files available for download
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
