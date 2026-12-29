import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default Leaflet marker icons under Vite bundling
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
}

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) });
    },
  });
  return null;
}

export default function PropertyMap({
  lat = 16.5062,
  lng = 80.648,
  title = 'Property Location',
  address = '',
  height = '360px',
  selectable = false,
  onPick,
}) {
  const safeLat = Number(lat) || 16.5062;
  const safeLng = Number(lng) || 80.648;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm" style={{ height }}>
      <MapContainer
        center={[safeLat, safeLng]}
        zoom={14}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter lat={safeLat} lng={safeLng} />
        {selectable && <ClickHandler onPick={onPick} />}
        <Marker position={[safeLat, safeLng]} icon={markerIcon}>
          <Popup>
            <div className="text-sm">
              <p className="font-bold text-navy-900">{title}</p>
              {address && <p className="mt-0.5 text-xs text-slate-600">{address}</p>}
              <p className="mt-1 text-[11px] text-slate-400">
                {safeLat.toFixed(4)}, {safeLng.toFixed(4)}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
