import { useEffect, useRef, useState } from "react";
import { L as tr } from "../site/i18n";
import { MapContainer, TileLayer, Circle, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface Geofence { lat: number; lng: number; radius: number }

interface Props {
  value: Geofence | null;
  onChange?: (g: Geofence) => void;   // omit for read-only
  canMove?: boolean;                  // false = only the radius can change (school admins)
  height?: number;
}

const DEFAULT_CENTER: [number, number] = [40.7128, -74.006]; // New York, until a school is placed

function ClickToPlace({ onPlace }: { onPlace: (lat: number, lng: number) => void }) {
  // wrap(): after dragging past the edge of the world the map repeats, and a click there reports e.g. 409.8°
  // for Baku (49.8° + 360°). The database only accepts -180…180, so bring it back onto the real map.
  useMapEvents({ click: (e) => { const p = e.latlng.wrap(); onPlace(p.lat, p.lng); } });
  return null;
}
/** Keeps the whole school area in view: once when the saved location arrives, and again when the radius changes. */
function FitCircle({ value }: { value: Geofence | null }) {
  const map = useMap();
  const key = value ? `${value.lat},${value.lng},${value.radius}` : "";
  useEffect(() => {
    if (!value) return;
    const t = setTimeout(() => {
      map.fitBounds(L.latLng(value.lat, value.lng).toBounds(value.radius * 2), { padding: [24, 24], maxZoom: 17, animate: true });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}
function FlyTo({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 17, { duration: 0.8 }); }, [center, map]);
  return null;
}

export function GeofenceMap({ value, onChange, canMove = true, height = 420 }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ display_name: string; lat: string; lon: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);
  const editable = !!onChange;
  const radius = value?.radius ?? 250;

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true); setSearchError(null);
    try {
      // OpenStreetMap's free geocoder (Nominatim). Max ~1 request/second; fine for occasional admin use.
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`);
      const list = await r.json();
      setResults(list);
      if (!list.length) setSearchError(tr("No places found. Try the school's full name and city.", "Yer tapılmadı. Məktəbin tam adını və şəhəri yazın.", "Ничего не найдено. Попробуйте полное название школы и город."));
    } catch { setSearchError(tr("Search failed. Check your internet connection.", "Axtarış alınmadı. İnternet bağlantısını yoxlayın.", "Поиск не удался. Проверьте подключение к интернету.")); }
    finally { setSearching(false); }
  }

  function place(lat: number, lng: number) {
    if (!onChange || !canMove) return;
    const p = L.latLng(lat, lng).wrap();      // longitude always -180…180, latitude -90…90
    onChange({ lat: +Math.max(-90, Math.min(90, p.lat)).toFixed(6), lng: +p.lng.toFixed(6), radius });
  }

  return (
    <div className="geofence">
      {editable && canMove && (
        <form className="row" onSubmit={search}>
          <input placeholder={tr("Search for the school (name, address, city)", "Məktəbi axtarın (ad, ünvan, şəhər)", "Найдите школу (название, адрес, город)")} value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit" disabled={searching}>{searching ? tr("Searching…", "Axtarılır…", "Ищем…") : tr("Search", "Axtar", "Найти")}</button>
        </form>
      )}
      {searchError && <p className="error">{searchError}</p>}
      {results.length > 0 && (
        <ul className="search-results">
          {results.map((r) => (
            <li key={r.lat + r.lon}>
              <button type="button" className="link" onClick={() => {
                const lat = +r.lat, lng = +r.lon; setFlyTarget([lat, lng]); place(lat, lng); setResults([]);
              }}>{r.display_name}</button>
            </li>
          ))}
        </ul>
      )}
      <MapContainer center={value ? [value.lat, value.lng] : DEFAULT_CENTER} zoom={value ? 17 : 11}
        style={{ height, borderRadius: 8 }} scrollWheelZoom worldCopyJump>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FlyTo center={flyTarget} />
        <FitCircle value={value} />
        {editable && canMove && <ClickToPlace onPlace={place} />}
        {value && <>
          <Circle center={[value.lat, value.lng]} radius={radius} pathOptions={{ color: "#42856C", fillOpacity: 0.15 }} />
          <CircleMarker center={[value.lat, value.lng]} radius={5} pathOptions={{ color: "#1d4ed8", fillOpacity: 1 }} />
        </>}
      </MapContainer>
      {editable && (
        <div className="radius">
          <label style={{ whiteSpace: "nowrap" }}>{tr("Radius:", "Radius:", "Радиус:")} <strong>{radius} m</strong></label>
          <input type="range" min={50} max={2000} step={10} value={radius} disabled={!value}
            onChange={(e) => value && onChange!({ ...value, radius: +e.target.value })} />
          <input type="number" min={50} max={5000} value={radius} disabled={!value} style={{ width: 90 }}
            onChange={(e) => value && onChange!({ ...value, radius: Math.max(50, Math.min(5000, +e.target.value || 50)) })} />
        </div>
      )}
      {editable && canMove && <p className="hint">{tr("Search for the school or click the map to place the center, then adjust the radius so the circle covers the whole campus.", "Məktəbi axtarın və ya mərkəzi qoymaq üçün xəritəyə klikləyin, sonra dairə bütün ərazini əhatə etsin deyə radiusu tənzimləyin.", "Найдите школу или нажмите на карту, чтобы поставить центр, затем настройте радиус, чтобы круг охватил всю территорию.")}</p>}
      {editable && !canMove && <p className="hint">{tr("You can make the school area larger or smaller. To move it, contact TopGuard support.", "Məktəb ərazisini böyüdə və ya kiçildə bilərsiniz. Yerini dəyişmək üçün TopGuard dəstəyinə yazın.", "Территорию можно увеличить или уменьшить. Чтобы перенести её, напишите в поддержку TopGuard.")}</p>}
    </div>
  );
}
