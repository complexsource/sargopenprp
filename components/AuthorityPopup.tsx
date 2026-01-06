'use client'

import { X, Building2, MapPin, ExternalLink } from 'lucide-react'
import type { AuthorityData, TPSInfo } from './AuthorityMarkers'

interface AuthorityPopupProps {
  authority: AuthorityData
  onClose: () => void
  onTPSClick: (tps: TPSInfo) => void
}

export default function AuthorityPopup({ authority, onClose, onTPSClick }: AuthorityPopupProps) {
  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-green-500 w-96 max-h-[600px] flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 bg-green-500 text-white rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          <h3 className="font-bold text-lg">{authority.authority}</h3>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
          className="text-white hover:bg-green-600 rounded p-1 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 py-3 border-b bg-green-50">
        <p className="text-sm text-gray-700">
          <span className="font-semibold">{authority.count}</span> Town Planning Schemes
        </p>
      </div>

      {/* TPS List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {authority.tpsList.map((tps) => (
            <button
              key={tps.gid}
              onClick={(e) => {
                e.stopPropagation()
                onTPSClick(tps)
              }}
              className="w-full px-4 py-3 text-left hover:bg-green-50 transition-colors group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors truncate">
                    {tps.tps_name}
                  </h4>
                  <div className="mt-1 space-y-1">
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{tps.village}, {tps.city}</span>
                    </p>
                    <div className="flex gap-2 text-xs text-gray-500">
                      <span>TPS No: {tps.tps_no}</span>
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
                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors flex-shrink-0 mt-1" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t bg-gray-50 rounded-b-lg">
        <p className="text-xs text-gray-500 text-center">
          Click on any TPS to view detailed plot boundaries
        </p>
      </div>
    </div>
  )
}
