import { divIcon } from 'leaflet'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { LocateFixed, MapPin } from 'lucide-react'

const KARACHI = [24.8607, 67.0011]

const pointIcons = {
  water: divIcon({
    className: 'cooling-marker',
    html: '<span class="cooling-marker__bubble cooling-marker__bubble--water">💧</span>',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  }),
  shade: divIcon({
    className: 'cooling-marker',
    html: '<span class="cooling-marker__bubble cooling-marker__bubble--shade">⛱</span>',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  }),
}

function hasCoordinates(item) {
  return Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude))
}

export default function KarachiMap({ reports, coolingPoints }) {
  const mappedReports = reports.filter(hasCoordinates)
  const mappedCoolingPoints = coolingPoints.filter(hasCoordinates)
  const heatGroups = mappedReports.reduce((groups, report) => {
    if (report.status === 'cleaned') return groups
    const key = `${Number(report.latitude).toFixed(2)},${Number(report.longitude).toFixed(2)}`
    const current = groups.get(key) || { latitude: Number(report.latitude), longitude: Number(report.longitude), count: 0 }
    current.count += 1
    groups.set(key, current)
    return groups
  }, new Map())

  return (
    <div className="relative h-full min-h-[370px] overflow-hidden rounded-[1.2rem] sm:min-h-[504px]">
      <MapContainer center={KARACHI} zoom={11} scrollWheelZoom className="h-full min-h-[370px] w-full sm:min-h-[504px]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mappedReports.map((report) => (
          <CircleMarker
            center={[Number(report.latitude), Number(report.longitude)]}
            key={`report-${report.id}`}
            pathOptions={{
              color: report.status === 'cleaned' ? '#16804b' : report.status === 'claimed' ? '#2585aa' : '#d99114',
              fillColor: report.status === 'cleaned' ? '#38a169' : report.status === 'claimed' ? '#48a6c7' : '#f4b544',
              fillOpacity: 0.9,
              weight: 2,
            }}
            radius={9}
          >
            <Popup>
              <div className="min-w-36">
                <strong>{report.title}</strong>
                <p>{report.area_name || 'Karachi'} · {report.status || 'open'}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {[...heatGroups.values()].map((group) => (
          <Circle
            center={[group.latitude, group.longitude]}
            key={`heat-${group.latitude}-${group.longitude}`}
            pathOptions={{
              color: '#b85a32',
              fillColor: '#f0a45a',
              fillOpacity: 0.14,
              weight: 1,
            }}
            radius={420 + group.count * 180}
          >
            <Popup>
              <strong>Neighborhood attention zone</strong>
              <p>{group.count} active {group.count === 1 ? 'report' : 'reports'} nearby</p>
            </Popup>
          </Circle>
        ))}
        {mappedCoolingPoints.map((point) => (
          <Marker
            icon={pointIcons[point.type] || pointIcons.shade}
            key={`cooling-${point.id}`}
            position={[Number(point.latitude), Number(point.longitude)]}
          >
            <Popup>
              <strong>{point.name}</strong>
              <p>{point.type === 'water' ? 'Water point' : 'Shaded spot'}</p>
              {point.address && <p>{point.address}</p>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="pointer-events-none absolute left-3 top-3 z-[500] flex flex-wrap gap-2">
        <span className="map-legend"><i className="legend-dot legend-dot--open" /> Open</span>
        <span className="map-legend"><i className="legend-dot legend-dot--claimed" /> Claimed</span>
        <span className="map-legend"><i className="legend-dot legend-dot--cleaned" /> Cleaned</span>
        <span className="map-legend"><i className="legend-dot legend-dot--heat" /> Attention zone</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 z-[500] flex flex-wrap gap-2">
        <span className="map-legend">💧 Water</span>
        <span className="map-legend">⛱ Shade</span>
        <span className="map-legend"><LocateFixed size={12} /> {mappedReports.length} reports · {mappedCoolingPoints.length} cool spots</span>
      </div>
      {reports.length > 0 && mappedReports.length === 0 && (
        <div className="pointer-events-none absolute inset-x-5 top-16 z-[500] rounded-xl bg-white/95 px-4 py-3 text-center text-xs text-slate-600 shadow">
          Add GPS coordinates to a report to display its pin here. Area-only reports remain on the board.
        </div>
      )}
      {reports.length === 0 && coolingPoints.length === 0 && (
        <div className="pointer-events-none absolute inset-x-5 top-16 z-[500] flex justify-center">
          <span className="rounded-full bg-white/95 px-4 py-2 text-xs font-medium text-slate-600 shadow">
            <MapPin className="mr-1 inline" size={13} /> Karachi · reports and cool spots appear here
          </span>
        </div>
      )}
    </div>
  )
}
