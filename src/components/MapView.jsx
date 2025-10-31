import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";

function MapUpdater({ lat, lon }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lon) {
      map.setView([lat, lon], 10);
    }
  }, [lat, lon, map]);
  return null;
}

export default function MapView({ loc }) {
  if (!loc) return null;

  const [lat, lon] = loc.split(",").map(Number);

  return (
    <MapContainer
      center={[lat, lon]}
      zoom={10}
      scrollWheelZoom={false}
      style={{ height: "300px", width: "100%", marginTop: "10px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://osm.org">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lon]}>
        <Popup>{`Location: ${lat}, ${lon}`}</Popup>
      </Marker>

      <MapUpdater lat={lat} lon={lon} />
    </MapContainer>
  );
}
