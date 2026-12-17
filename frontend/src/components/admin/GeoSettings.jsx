import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Marker, useMapEvents } from 'react-leaflet';
import axios from 'axios';
// IMPORTANT: You must import Leaflet CSS in main.jsx, or the map will look broken.

// Component to handle map clicks
const LocationMarker = ({ setPos }) => {
  useMapEvents({
    click(e) {
      setPos(e.latlng);
    },
  });
  return null;
};

const GeoSettings = () => {
  const [position, setPosition] = useState({ lat: 12.9716, lng: 77.5946 });
  const [radius, setRadius] = useState(500);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/admin/settings/geo');
        if (data.lat) setPosition({ lat: data.lat, lng: data.lng });
        if (data.radius) setRadius(data.radius);
      } catch (error) {
        console.error("Failed to load geo settings", error);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/admin/settings/geo', {
        lat: position.lat,
        lng: position.lng,
        radius
      });
      alert("✅ Geofence Updated Successfully!");
    } catch (error) {
      alert("Error updating settings");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex flex-wrap items-end gap-4 border-b border-slate-200 px-5 py-4">
      {[['Latitude', position.lat], ['Longitude', position.lng]].map(([label, value]) => (
        <label key={label} className="text-xs text-slate-500">{label}
          <input value={value.toFixed(5)} disabled className="mt-1 block w-32 bg-slate-50" />
        </label>
      ))}
      <label className="text-xs text-slate-500">Radius (meters)
        <input type="number" value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="mt-1 block w-32" />
      </label>
      <button onClick={handleSave} disabled={loading} className="ml-auto rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
        {loading ? 'Saving...' : 'Save settings'}
      </button>
    </div>
    <p className="px-5 py-2 text-xs text-slate-500">Click the map to set the hostel's center.</p>
    <div className="relative z-0 min-h-[400px] flex-1">
      <MapContainer center={[position.lat, position.lng]} zoom={15} style={{ height: '100%', width: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        <LocationMarker setPos={setPosition} />
        <Marker position={[position.lat, position.lng]} />
        <Circle center={[position.lat, position.lng]} radius={radius} pathOptions={{ color: '#2563eb', fillOpacity: 0.15 }} />
      </MapContainer>
    </div>
  </div>
);
};

export default GeoSettings;