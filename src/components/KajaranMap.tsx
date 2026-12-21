import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';if (typeof window !== 'undefined') {
  const workerUrl = new URL('maplibre-gl/dist/maplibre-gl-csp-worker.js', import.meta.url).toString();
  const ml = maplibregl as unknown as { setWorkerUrl?: (url: string) => void };
  if (typeof ml.setWorkerUrl === 'function') {
    ml.setWorkerUrl(workerUrl);
  }
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
















 



import {
  Check,
  Copy,
  ExternalLink,
  LocateFixed,
  Maximize2,
  Navigation,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  KAJARAN_SPOTS,
  Lang,
  MAP_PIN_ORDER,
  PIN_COORDS,
  UI_TEXT,
  WorkItem,
  WORKS,
} from '../data/portfolioData';
import { ArtworkImage } from './ArtworkImage';

interface KajaranMapProps {
  lang: Lang;
  selectedWorkId: number;
  onSelectWorkId: (id: number) => void;
  onOpenLightbox: (work: WorkItem) => void;
  onSendPreset: (type: string, text: string) => void;
}

const VIEW_PITCH = 56;
const VIEW_BEARING = -18;
const STYLE_3D = 'https://tiles.openfreemap.org/styles/liberty';
const STYLE_DARK_FALLBACK: maplibregl.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': '#11151c',
      },
    },
  ],
};


const STYLE_SAT: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    sat: {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imagery © Esri',
    },
  },
  layers: [{ id: 'sat', type: 'raster', source: 'sat' }],
};

type BaseMode = 'dark' | 'light' | 'sat';
type LayerFilter = 'all' | 'murals' | 'spots';
type TravelProfile = 'foot' | 'driving';

interface RouteGeoJson {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: Record<string, never>;
    geometry: {
      type: 'LineString';
      coordinates: number[][];
    };
  }>;
}

function haversineMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const aa = s1 * s1 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * s2 * s2;
  return 2 * R * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
}

function formatDistance(meters: number, lang: Lang): string {
  const mUnit = lang === 'en' ? 'm' : lang === 'ru' ? 'м' : 'մ';
  const kmUnit = lang === 'en' ? 'km' : lang === 'ru' ? 'км' : 'կմ';
  return meters < 1000 ? `${Math.round(meters)} ${mUnit}` : `${(meters / 1000).toFixed(2)} ${kmUnit}`;
}

function formatDuration(meters: number, durSec: number, profile: TravelProfile, lang: Lang): string {
  const speed = profile === 'driving' ? 550 : 80;
  const mins = Math.max(1, durSec > 0 ? Math.round(durSec / 60) : Math.round(meters / speed));
  if (lang === 'en') return `${mins} min`;
  if (lang === 'ru') return `${mins} мин`;
  return `${mins} ր`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const KajaranMap: React.FC<KajaranMapProps> = ({
  lang,
  selectedWorkId,
  onSelectWorkId,
  onOpenLightbox,
  onSendPreset,
}) => {
  const t = UI_TEXT[lang];
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Record<number, HTMLButtonElement>>({});
  const spotMarkersRef = useRef<Record<string, HTMLButtonElement>>({});
  const gpsMarkerRef = useRef<maplibregl.Marker | null>(null);
  const routeAbortRef = useRef<AbortController | null>(null);
  const routeGeoJsonRef = useRef<RouteGeoJson | null>(null);
  const baseModeRef = useRef<BaseMode>('dark');

  const [mapError, setMapError] = useState(false);
  const [baseMode, setBaseMode] = useState<BaseMode>('dark');
  const [is3D, setIs3D] = useState(true);
  const [layerFilter, setLayerFilter] = useState<LayerFilter>('all');
  const [travelProfile, setTravelProfile] = useState<TravelProfile>('foot');
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const [showLinkLines, setShowLinkLines] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [routeFrom, setRouteFrom] = useState<string>('gps');
  const [gpsCoords, setGpsCoords] = useState<[number, number] | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [routeSummary, setRouteSummary] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  const selectedWork = useMemo(
    () => WORKS.find((w) => w.id === selectedWorkId) || WORKS[1],
    [selectedWorkId]
  );

  const selectedSpot = useMemo(
    () => (activeSpotId ? KAJARAN_SPOTS.find((s) => s.id === activeSpotId) || null : null),
    [activeSpotId]
  );

  const searchPool = useMemo(() => {
    const worksList = MAP_PIN_ORDER.map((wId, idx) => {
      const work = WORKS.find((w) => w.id === wId);
      if (!work) return null;
      const d = work[lang];
      const blob = [
        work.hy.shortLabel,
        work.hy.streetLabel,
        work.en.shortLabel,
        work.en.streetLabel,
        work.ru.shortLabel,
        work.ru.streetLabel,
      ]
        .join(' ')
        .toLowerCase();
      return { kind: 'work' as const, id: wId, num: String(idx + 1), label: d.shortLabel, street: d.streetLabel, blob };
    }).filter(Boolean) as Array<{
      kind: 'work';
      id: number;
      num: string;
      label: string;
      street: string;
      blob: string;
    }>;

    const spotsList = KAJARAN_SPOTS.map((sp, idx) => {
      const d = sp[lang];
      const blob = [
        sp.hy.shortLabel,
        sp.hy.streetLabel,
        sp.en.shortLabel,
        sp.en.streetLabel,
        sp.ru.shortLabel,
        sp.ru.streetLabel,
      ]
        .join(' ')
        .toLowerCase();
      return { kind: 'spot' as const, id: sp.id, num: `S${idx + 1}`, label: d.shortLabel, street: d.streetLabel, blob };
    });

    return [...worksList, ...spotsList];
  }, [lang]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q ? searchPool.filter((item) => item.blob.includes(q)) : searchPool;
  }, [searchPool, searchQuery]);

  const ensureRouteLayers = (map: maplibregl.Map) => {
    if (!map.getSource('mural-route')) {
      map.addSource('mural-route', {
        type: 'geojson',
        data: routeGeoJsonRef.current || { type: 'FeatureCollection', features: [] },
      });
    }
    if (!map.getLayer('mural-route-casing')) {
      map.addLayer({
        id: 'mural-route-casing',
        type: 'line',
        source: 'mural-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#0b0b0d', 'line-width': 7, 'line-opacity': 0.85 },
      });
    }
    if (!map.getLayer('mural-route-line')) {
      map.addLayer({
        id: 'mural-route-line',
        type: 'line',
        source: 'mural-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#d9a13b', 'line-width': 4, 'line-opacity': 0.95 },
      });
    }
  };

  const add3DBuildings = (map: maplibregl.Map) => {
    try {
      if (map.getLayer('building-3d-extra')) return;
      const sources = map.getStyle().sources || {};
      const vecSrc = Object.keys(sources).find((k) => sources[k].type === 'vector');
      if (!vecSrc) return;
      map.addLayer({
        id: 'building-3d-extra',
        type: 'fill-extrusion',
        source: vecSrc,
        'source-layer': 'building',
        minzoom: 14,
        paint: {
          'fill-extrusion-color': '#cfcac0',
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.88,
        },
      });
    } catch {
      // ignore if style lacks building layer
    }
  };

  const renderRoute = (coordsList: number[][]) => {
    const map = mapRef.current;
    if (!map) return;
    const fc: RouteGeoJson = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: coordsList },
        },
      ],
    };
    routeGeoJsonRef.current = fc;
    ensureRouteLayers(map);
    const src = map.getSource('mural-route') as maplibregl.GeoJSONSource | undefined;
    if (src) src.setData(fc);
  };

  const clearRoute = () => {
    if (routeAbortRef.current) {
      try {
        routeAbortRef.current.abort();
      } catch {
        // ignore
      }
      routeAbortRef.current = null;
    }
    routeGeoJsonRef.current = null;
    setShowLinkLines(false);
    setRouteSummary('');
    const map = mapRef.current;
    if (map) {
      const src = map.getSource('mural-route') as maplibregl.GeoJSONSource | undefined;
      if (src) src.setData({ type: 'FeatureCollection', features: [] });
    }
  };

  const fitOverview = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = new maplibregl.LngLatBounds();
    Object.values(PIN_COORDS).forEach(([lat, lng]) => bounds.extend([lng, lat]));
    KAJARAN_SPOTS.forEach((sp) => bounds.extend([sp.coords[1], sp.coords[0]]));
    if (gpsCoords) bounds.extend([gpsCoords[1], gpsCoords[0]]);
    map.fitBounds(bounds, {
      padding: 64,
      maxZoom: 16.2,
      pitch: is3D ? VIEW_PITCH : 0,
      bearing: VIEW_BEARING,
      duration: 900,
    });
  }; const BUILDINGS_LAYER_ID = 'kajaran-3d-buildings';
 

const ensure3DBuildings = (map: maplibregl.Map, enabled: boolean) => {
  if (!map.isStyleLoaded()) return;

  if (!enabled) {
    if (map.getLayer(BUILDINGS_LAYER_ID)) {
      map.removeLayer(BUILDINGS_LAYER_ID);
    }
    return;
  }

  if (map.getLayer(BUILDINGS_LAYER_ID)) return;

  const style = map.getStyle();
  const sources = style?.sources ?? {};
  const vectorSourceEntry = Object.entries(sources).find(
    ([, src]) => (src as { type?: string }).type === 'vector'
  );

  if (!vectorSourceEntry) return;
  const [sourceId] = vectorSourceEntry;

  const labelLayerId = style?.layers?.find(
    (layer) => layer.type === 'symbol' && (layer.layout as Record<string, unknown>)?.['text-field']
  )?.id;

  map.addLayer(
    {
      id: BUILDINGS_LAYER_ID,
      source: sourceId,
      'source-layer': 'building',
      type: 'fill-extrusion',
      minzoom: 14,
      paint: {
        'fill-extrusion-color': '#2b313c',
        'fill-extrusion-height': [
          'coalesce',
          ['get', 'render_height'],
          ['get', 'height'],
          12,
        ],
        'fill-extrusion-base': [
          'coalesce',
          ['get', 'render_min_height'],
          ['get', 'min_height'],
          0,
        ],
        'fill-extrusion-opacity': 0.85,
      },
    },
    labelLayerId
  );
};

ensure3DBuildings
  const flyToCoords = (coords: [number, number], zoom = 17.5) => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [coords[1], coords[0]],
      zoom,
     pitch: is3D ? VIEW_PITCH : 0,


      bearing: VIEW_BEARING,
      duration: 900,
    });
  };

  const fetchRouteSegment = async (
    a: [number, number],
    b: [number, number],
    profile: TravelProfile
  ) => {
    if (routeAbortRef.current) {
      try {
        routeAbortRef.current.abort();
      } catch {
        // ignore
      }
    }
    const ctrl = new AbortController();
    routeAbortRef.current = ctrl;
    try {
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/${profile}/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`,
        { signal: ctrl.signal }
      );
      const data = await res.json();
      if (data?.routes?.[0]) {
        return {
          coords: data.routes[0].geometry.coordinates as number[][],
          distance: data.routes[0].distance as number,
          duration: (data.routes[0].duration || 0) as number,
        };
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return null;
    }
    return {
      coords: [
        [a[1], a[0]],
        [b[1], b[0]],
      ],
      distance: haversineMeters(a, b),
      duration: 0,
    };
  };

  const buildRouteToCurrent = async () => {
    const dest = selectedSpot ? selectedSpot.coords : PIN_COORDS[selectedWorkId];
    if (!dest) return;
    let start: [number, number] = gpsCoords || PIN_COORDS[2];
    if (routeFrom.startsWith('work:')) {
      const wId = Number(routeFrom.split(':')[1]);
      if (PIN_COORDS[wId]) start = PIN_COORDS[wId];
    }
    const seg = await fetchRouteSegment(start, dest, travelProfile);
    if (!seg) return;
    setShowLinkLines(false);
    renderRoute(seg.coords);
    setRouteSummary(
      `${formatDistance(seg.distance, lang)} · ${formatDuration(seg.distance, seg.duration, travelProfile, lang)}`
    );
    const map = mapRef.current;
    if (map) {
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend([start[1], start[0]]);
      bounds.extend([dest[1], dest[0]]);
      map.fitBounds(bounds, { padding: 80, maxZoom: 17.2, pitch: is3D ? VIEW_PITCH : 0, duration: 900 });
    }
  };

  const buildFullTour = async () => {
    let combined: number[][] = [];
    let totalDist = 0;
    let totalDur = 0;
    for (let i = 0; i < MAP_PIN_ORDER.length - 1; i++) {
      const a = PIN_COORDS[MAP_PIN_ORDER[i]];
      const b = PIN_COORDS[MAP_PIN_ORDER[i + 1]];
      const seg = await fetchRouteSegment(a, b, travelProfile);
      if (!seg) return;
      totalDist += seg.distance;
      totalDur += seg.duration;
      combined = combined.concat(i === 0 ? seg.coords : seg.coords.slice(1));
    }
    setShowLinkLines(false);
    renderRoute(combined);
    setRouteSummary(
      `${formatDistance(totalDist, lang)} · ${formatDuration(totalDist, totalDur, travelProfile, lang)}`
    );
    fitOverview();
  };

  const handleToggleLinkLines = () => {
    const next = !showLinkLines;
    setShowLinkLines(next);
    if (!next) {
      clearRoute();
      return;
    }
    const coords = MAP_PIN_ORDER.map((id) => [PIN_COORDS[id][1], PIN_COORDS[id][0]]);
    renderRoute(coords);
    let direct = 0;
    for (let i = 0; i < MAP_PIN_ORDER.length - 1; i++) {
      direct += haversineMeters(PIN_COORDS[MAP_PIN_ORDER[i]], PIN_COORDS[MAP_PIN_ORDER[i + 1]]);
    }
    setRouteSummary(formatDistance(direct, lang));
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setRouteSummary(t.gpsErrorGeneric);
      return;
    }
    if (
      window.location.protocol !== 'https:' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      setRouteSummary(t.gpsErrorHttp);
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setGpsCoords(coords);
        setRouteFrom('gps');
        setGpsLoading(false);
        const map = mapRef.current;
        if (map) {
          if (gpsMarkerRef.current) {
            gpsMarkerRef.current.setLngLat([coords[1], coords[0]]);
          } else {
            const dot = document.createElement('div');
            dot.className = 'w-4 h-4 rounded-full bg-[#3b82f6] border-[3px] border-white shadow-lg';
            gpsMarkerRef.current = new maplibregl.Marker({ element: dot })
              .setLngLat([coords[1], coords[0]])
              .addTo(map);
          }
          flyToCoords(coords, 16.5);
        }
      },
      (err) => {
        setGpsLoading(false);
        setRouteSummary(err.code === 1 ? t.gpsErrorDenied : t.gpsErrorGeneric);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const usingFallbackRef = useRef(false);

  const switchBaseMode = (mode: BaseMode) => {
    const map = mapRef.current;
    const prevWasSat = baseModeRef.current === 'sat';
    const nextIsSat = mode === 'sat';
    baseModeRef.current = mode;
    setBaseMode(mode);
    if (!map) return;
    if (prevWasSat !== nextIsSat) {
      map.setStyle(
        nextIsSat ? STYLE_SAT : usingFallbackRef.current ? STYLE_DARK_FALLBACK : STYLE_3D
      );
    }
  };

  const toggle3D = () => {
    const map = mapRef.current;
   const next = !is3D;
    setIs3D(next);
    if (map) {
      map.easeTo({ pitch: next ? VIEW_PITCH : 0, bearing: next ? VIEW_BEARING : 0, duration: 700 });
    }
  };

  // Initialize MapLibre cleanly — NO cooperative gesture popup hints, NO compass arrow clutter
  useEffect(() => {
    if (!mapContainerRef.current) return;
    try {
      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: STYLE_3D,
        center: [46.1575, 39.1505],
        zoom: 15.4,
        pitch: VIEW_PITCH,
        bearing: VIEW_BEARING,
        maxPitch: 75,
        attributionControl: false,
        cooperativeGestures: false,
      });

      mapRef.current = map;

      // Minimal zoom controls only (compass arrow disabled per user request)
      map.addControl(new maplibregl.NavigationControl({ showCompass: false, showZoom: true }), 'top-right');
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

      let styleLoaded = false;
      const activateFallback = () => {
        if (usingFallbackRef.current || baseModeRef.current === 'sat') return;
        usingFallbackRef.current = true;
        try {
          map.setStyle(STYLE_DARK_FALLBACK);

        } catch {
          setMapError(true);
        }
      };

      const fallbackTimer = window.setTimeout(() => {
        if (!styleLoaded) activateFallback();
      }, 4500);

      map.on('error', () => {
        if (!styleLoaded) activateFallback();
      });

      map.on('style.load', () => {
        styleLoaded = true;
        window.clearTimeout(fallbackTimer);
        if (!usingFallbackRef.current && baseModeRef.current !== 'sat') {
          add3DBuildings(map);
        }
        ensureRouteLayers(map);
        if (routeGeoJsonRef.current) {
          const src = map.getSource('mural-route') as maplibregl.GeoJSONSource | undefined;
          if (src) src.setData(routeGeoJsonRef.current);
        }
      });

      MAP_PIN_ORDER.forEach((workId, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = String(idx + 1);
        btn.ariaLabel = `Mural #${idx + 1}`;
        btn.className =
          'w-7 h-7 rounded-full border-2 border-[#0b0b0d] font-semibold text-xs flex items-center justify-center shadow-lg transition-transform cursor-pointer';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setActiveSpotId(null);
          onSelectWorkId(workId);
          map.flyTo({
            center: [PIN_COORDS[workId][1], PIN_COORDS[workId][0]],
            zoom: 17.5,
            pitch: VIEW_PITCH,
            bearing: VIEW_BEARING,
            duration: 900,
          });
        });
        new maplibregl.Marker({ element: btn })
          .setLngLat([PIN_COORDS[workId][1], PIN_COORDS[workId][0]])
          .addTo(map);
        markersRef.current[workId] = btn;
      });

      KAJARAN_SPOTS.forEach((sp, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = `S${i + 1}`;
        btn.ariaLabel = `Spot S${i + 1}`;
        btn.className =
          'w-6 h-6 rounded-full border-2 border-[#0b0b0d] font-semibold text-[10px] flex items-center justify-center shadow-md transition-transform cursor-pointer';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setActiveSpotId(sp.id);
          map.flyTo({
            center: [sp.coords[1], sp.coords[0]],
            zoom: 17.4,
            pitch: VIEW_PITCH,
            bearing: VIEW_BEARING,
            duration: 900,
          });
        });
        new maplibregl.Marker({ element: btn })
          .setLngLat([sp.coords[1], sp.coords[0]])
          .addTo(map);
        spotMarkersRef.current[sp.id] = btn;
      });

      const bounds = new maplibregl.LngLatBounds();
      Object.values(PIN_COORDS).forEach(([lat, lng]) => bounds.extend([lng, lat]));
      KAJARAN_SPOTS.forEach((sp) => bounds.extend([sp.coords[1], sp.coords[0]]));
      map.fitBounds(bounds, {
        padding: 64,
        maxZoom: 16.2,
        pitch: VIEW_PITCH,
        bearing: VIEW_BEARING,
        duration: 0,
      });

      const onResize = () => map.resize();
      window.addEventListener('resize', onResize);
      const r1 = window.setTimeout(() => map.resize(), 180);
      const r2 = window.setTimeout(() => map.resize(), 700);

      return () => {
        window.clearTimeout(fallbackTimer);
        window.clearTimeout(r1);
        window.clearTimeout(r2);
        window.removeEventListener('resize', onResize);
        map.remove();
        mapRef.current = null;
      };
    } catch {
      setMapError(true);
    }
  }, []);

  // Sync pin active styling and layer visibility
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, btn]) => {
      const active = !activeSpotId && Number(id) === selectedWorkId;
      btn.style.display = layerFilter === 'spots' ? 'none' : 'flex';
      btn.style.background = active ? '#f3f1ec' : '#d9a13b';
      btn.style.color = '#0b0b0d';
      btn.style.transform = active ? 'scale(1.2)' : 'scale(1)';
      btn.style.boxShadow = active
        ? '0 0 0 4px rgba(217,161,59,0.45), 0 6px 16px rgba(0,0,0,0.6)'
        : '0 4px 12px rgba(0,0,0,0.55)';
    });
    Object.entries(spotMarkersRef.current).forEach(([id, btn]) => {
      const active = activeSpotId === id;
      btn.style.display = layerFilter === 'murals' ? 'none' : 'flex';
      btn.style.background = active ? '#f3f1ec' : '#5e7c6d';
      btn.style.color = active ? '#0b0b0d' : '#f3f1ec';
      btn.style.transform = active ? 'scale(1.2)' : 'scale(1)';
    });
  }, [selectedWorkId, activeSpotId, layerFilter]);

  const previewData = selectedSpot
    ? {
        img: selectedSpot.img,
        badge: `${selectedSpot[lang].badge} · ${selectedSpot[lang].streetLabel}`,
        meta: selectedSpot[lang].meta,
        title: selectedSpot[lang].title,
        desc: selectedSpot[lang].desc,
        extra: selectedSpot[lang].extra,
        coords: selectedSpot.coords,
      }
    : {
        img: selectedWork.img,
        badge: `#${MAP_PIN_ORDER.indexOf(selectedWork.id) + 1} · ${selectedWork[lang].streetLabel}`,
        meta: `${selectedWork[lang].metaLeft} · ${selectedWork[lang].metaRight}`,
        title: selectedWork[lang].title,
        desc: selectedWork[lang].story[0],
        extra: selectedWork[lang].surfaceNote,
        coords: PIN_COORDS[selectedWork.id],
      };

  const handleCopyPreviewLink = async () => {
    const payload = selectedSpot
      ? `${selectedSpot.coords[0].toFixed(6)}, ${selectedSpot.coords[1].toFixed(6)}`
      : `${window.location.origin}${window.location.pathname}#work-${selectedWork.id}`;
    const ok = await copyText(payload);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    }
  };

  return (
    <section id="map" className="scroll-mt-24 py-16 md:py-20 border-t border-white/[0.07]">
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {t.mapHeading}
          </h2>
          <p className="mt-3 text-[15px] text-[#a6a29a] leading-relaxed">{t.mapSub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#a6a29a]">
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d9a13b]" />
            {t.legMural}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5e7c6d]" />
            {t.legSpots}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
            {t.legGps}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 bg-[#d9a13b]" />
            {t.legRoute}
          </span>
        </div>
      </div>

      <div className="luminous-card !overflow-visible rounded-2xl border border-[#6fa3e6]/24 bg-[#0d172a]/90 p-4 sm:p-5 space-y-4">
        {/* Clean Toolbar: Search + Route + Layer Controls */}
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#a6a29a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full h-10 pl-10 pr-9 rounded-lg bg-[#0b0b0d] border border-white/[0.1] text-sm text-[#f3f1ec] placeholder:text-[#76736c] focus:outline-none focus:border-[#d9a13b]/70"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a6a29a] hover:text-[#f3f1ec] p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {searchOpen && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-60 overflow-y-auto rounded-lg bg-[#0d172a] border border-[#6fa3e6]/25 shadow-2xl">
                {searchMatches.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-[#a6a29a]">{t.noSpotsFound}</div>
                ) : (
                  searchMatches.map((entry) => (
                    <button
                      key={`${entry.kind}-${entry.id}`}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery(entry.label);
                        if (entry.kind === 'work') {
                          setActiveSpotId(null);
                          onSelectWorkId(entry.id);
                          flyToCoords(PIN_COORDS[entry.id], 17.5);
                        } else {
                          setActiveSpotId(entry.id);
                          const sp = KAJARAN_SPOTS.find((s) => s.id === entry.id);
                          if (sp) flyToCoords(sp.coords, 17.4);
                        }
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm flex items-center justify-between gap-3 hover:bg-white/[0.05] border-b border-white/[0.05] last:border-b-0"
                    >
                      <span className="text-[#f3f1ec] truncate">
                        <span className="text-[#d9a13b] font-medium tabular-nums mr-2">{entry.num}</span>
                        {entry.label}
                      </span>
                      <span className="text-xs text-[#a6a29a] whitespace-nowrap">{entry.street}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="inline-flex rounded-lg bg-[#0b0b0d] border border-white/[0.1] p-1 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setTravelProfile('foot')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                travelProfile === 'foot' ? 'bg-[#d9a13b] text-[#0b0b0d]' : 'text-[#a6a29a] hover:text-[#f3f1ec]'
              }`}
            >
              {t.walkMode}
            </button>
            <button
              type="button"
              onClick={() => setTravelProfile('driving')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                travelProfile === 'driving' ? 'bg-[#d9a13b] text-[#0b0b0d]' : 'text-[#a6a29a] hover:text-[#f3f1ec]'
              }`}
            >
              {t.driveMode}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLocateMe}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                gpsCoords
                  ? 'border-[#3b82f6]/60 bg-[#3b82f6]/15 text-[#bfdbfe]'
                  : 'border-white/[0.12] text-[#f3f1ec] hover:border-[#d9a13b]/50'
              }`}
            >
              <LocateFixed className="w-3.5 h-3.5" />
              {gpsLoading ? t.gpsLoading : t.myLocation}
            </button>

            <select
              value={routeFrom}
              onChange={(e) => setRouteFrom(e.target.value)}
              aria-label="Route start point"
              className="h-9 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-xs text-[#f3f1ec] max-w-[200px] focus:outline-none focus:border-[#d9a13b]"
            >
              <option value="gps">{t.fromGps}</option>
              {MAP_PIN_ORDER.map((wId, idx) => {
                const w = WORKS.find((item) => item.id === wId);
                return w ? (
                  <option key={wId} value={`work:${wId}`}>
                    {t.fromLabel} #{idx + 1} {w[lang].shortLabel}
                  </option>
                ) : null;
              })}
            </select>

            <button
              type="button"
              onClick={buildRouteToCurrent}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium bg-[#d9a13b] text-[#0b0b0d] hover:bg-[#e9bf6c] transition-colors whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" />
              {t.buildRoute}
            </button>

            <button
              type="button"
              onClick={buildFullTour}
              className="inline-flex items-center h-9 px-3 rounded-lg text-xs font-medium border border-white/[0.12] text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors whitespace-nowrap"
            >
              {t.tourRoute}
            </button>

            <button
              type="button"
              onClick={clearRoute}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium border border-white/[0.12] text-[#a6a29a] hover:text-[#f3f1ec] hover:border-white/25 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.clearRoute}
            </button>

            <button
              type="button"
              onClick={fitOverview}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium border border-white/[0.12] text-[#a6a29a] hover:text-[#f3f1ec] hover:border-white/25 transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {t.overviewMap}
            </button>
          </div>

          {routeSummary && (
            <div className="text-xs font-medium text-[#e9bf6c] tabular-nums">{routeSummary}</div>
          )}
        </div>

        {/* Layer filter row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'murals', 'spots'] as LayerFilter[]).map((key) => {
              const label = key === 'all' ? t.layerAll : key === 'murals' ? t.layerMurals : t.layerSpots;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLayerFilter(key)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                    layerFilter === key
                      ? 'bg-white/[0.1] text-[#f3f1ec]'
                      : 'text-[#a6a29a] hover:text-[#f3f1ec]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleToggleLinkLines}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                showLinkLines ? 'bg-[#d9a13b]/20 text-[#e9bf6c]' : 'text-[#a6a29a] hover:text-[#f3f1ec]'
              }`}
            >
              {t.toggleLines}
            </button>
          </div>
          <span className="text-[#76736c] hidden sm:inline">{t.mapCityLabel}</span>
        </div>

        {/* Map Canvas & Artwork Preview Split */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_0.85fr] gap-4 items-stretch">
          <div
            className={`relative w-full h-[440px] lg:h-[520px] rounded-xl overflow-hidden border border-[#6fa3e6]/22 bg-[#0b1322] ${
              baseMode === 'dark' ? 'map-dark' : ''
            }`}
          >
            <div ref={mapContainerRef} className="w-full h-full" />

            {mapError && (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-[#a6a29a] bg-[#0e0e12]">
                {t.mapLoadError}
              </div>
            )}

            {/* Clean top-left style switcher only — zero arrows/banners/hints */}
            {!mapError && (
              <div className="arch-keep-light absolute top-3 left-3 z-10 inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#0b0b0d]/90 backdrop-blur-sm border border-white/[0.12]">
                {(['dark', 'light', 'sat'] as BaseMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => switchBaseMode(m)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      baseMode === m ? 'bg-[#d9a13b] text-[#0b0b0d]' : 'text-[#a6a29a] hover:text-[#f3f1ec]'
                    }`}
                  >
                    {m === 'dark' ? t.modeDark : m === 'light' ? t.modeLight : t.modeSat}
                  </button>
                ))}
                <span className="w-px h-4 bg-white/[0.12] mx-1" aria-hidden="true" />
                <button
                  type="button"
                  onClick={toggle3D}
                  className={`px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    is3D ? 'text-[#e9bf6c]' : 'text-[#a6a29a] hover:text-[#f3f1ec]'
                  }`}
                >
                  3D
                </button>
              </div>
            )}
          </div>

          {/* Side Preview Card */}
          <div className="flex flex-col rounded-xl overflow-hidden border border-[#6fa3e6]/20 bg-[#0d172a]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#080f1d] arch-keep-light">
              <ArtworkImage
                src={previewData.img}
                alt={previewData.title}
                label={selectedSpot ? selectedSpot[lang].shortLabel : selectedWork[lang].shortLabel}
                sublabel={selectedSpot ? selectedSpot[lang].streetLabel : selectedWork[lang].streetLabel}
                variant={selectedSpot ? 'wall-before' : 'mural'}
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
              <span className="absolute bottom-3 left-3 text-xs font-medium text-[#f3f1ec]">
                {previewData.badge}
              </span>
            </div>

            <div className="p-5 flex flex-col flex-1 gap-3">
              <p className="text-xs text-[#d9a13b]">{previewData.meta}</p>
              <h3 className="text-base font-semibold text-[#f3f1ec] leading-snug">
                {previewData.title}
              </h3>
              <p className="text-sm text-[#a6a29a] line-clamp-3 leading-relaxed">
                {previewData.desc}
              </p>
              <p className="text-xs text-[#858179] pt-2 border-t border-white/[0.07]">
                {previewData.extra}
              </p>
              <p className="text-xs text-[#76736c] tabular-nums flex flex-wrap items-center justify-between gap-2">
                <span>
                  {previewData.coords[0].toFixed(5)}, {previewData.coords[1].toFixed(5)}
                </span>
                {gpsCoords && (
                  <span className="text-[#ecc474] font-medium">
                    {lang === 'hy' ? 'Հեռավորություն․ ' : lang === 'ru' ? 'Расстояние: ' : 'Distance: '}
                    {formatDistance(haversineMeters(gpsCoords, previewData.coords), lang)}
                  </span>
                )}
              </p>

              <div className="mt-auto pt-3 flex flex-col gap-2">
                {!selectedSpot && (
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(selectedWork)}
                    className="w-full h-10 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-sm font-medium hover:bg-[#e9bf6c] transition-colors"
                  >
                    {t.mapOpenStory}
                  </button>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${previewData.coords[0]},${previewData.coords[1]}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 h-9 rounded-lg border border-white/[0.12] text-[11px] font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors whitespace-nowrap"
                  >
                    Google
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`https://yandex.com/maps/?pt=${previewData.coords[1]},${previewData.coords[0]}&z=17&l=map`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 h-9 rounded-lg border border-white/[0.12] text-[11px] font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors whitespace-nowrap"
                  >
                    Yandex
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPreviewLink}
                    className="inline-flex items-center justify-center gap-1 h-9 rounded-lg border border-white/[0.12] text-[11px] font-medium text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors whitespace-nowrap"
                  >
                    {copiedLink ? <Check className="w-3 h-3 text-[#d9a13b]" /> : <Copy className="w-3 h-3" />}
                    {copiedLink ? t.copied : lang === 'hy' ? 'Հղում' : lang === 'ru' ? 'Ссылка' : 'Link'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const label = selectedSpot ? selectedSpot[lang].shortLabel : selectedWork[lang].shortLabel;
                    const street = selectedSpot ? selectedSpot[lang].streetLabel : selectedWork[lang].streetLabel;
                    const prefix =
                      lang === 'en'
                        ? 'Similar work near '
                        : lang === 'ru'
                        ? 'Похожий мурал в районе '
                        : 'Նման աշխատանք / առաջարկ՝ ';
                    onSendPreset('mural', `${prefix}${label} (${street}) — `);
                  }}
                  className="w-full h-9 rounded-lg border border-white/[0.12] text-xs font-medium text-[#a6a29a] hover:text-[#f3f1ec] hover:border-[#d9a13b]/50 transition-colors"
                >
                  {t.mapOrderSimilar}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Location Quick-Select Buttons */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-white/[0.07]">
          {layerFilter !== 'spots' &&
            MAP_PIN_ORDER.map((workId, idx) => {
              const work = WORKS.find((w) => w.id === workId);
              if (!work) return null;
              const active = !activeSpotId && workId === selectedWorkId;
              return (
                <button
                  key={workId}
                  type="button"
                  onClick={() => {
                    setActiveSpotId(null);
                    onSelectWorkId(workId);
                    flyToCoords(PIN_COORDS[workId], 17.5);
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#d9a13b] bg-[#d9a13b]/15 text-[#f3f1ec]'
                      : 'border-white/[0.09] text-[#a6a29a] hover:text-[#f3f1ec] hover:border-white/25'
                  }`}
                >
                  <span className="tabular-nums text-[#d9a13b] font-semibold">{idx + 1}</span>
                  {work[lang].shortLabel}
                </button>
              );
            })}

          {layerFilter !== 'murals' &&
            KAJARAN_SPOTS.map((sp, i) => {
              const active = activeSpotId === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    setActiveSpotId(sp.id);
                    flyToCoords(sp.coords, 17.4);
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#d9a13b] bg-[#d9a13b]/15 text-[#f3f1ec]'
                      : 'border-white/[0.09] text-[#a6a29a] hover:text-[#f3f1ec] hover:border-white/25'
                  }`}
                >
                  <span className="tabular-nums text-[#8ab09d] font-semibold">S{i + 1}</span>
                  {sp[lang].shortLabel}
                </button>
              );
            })}
        </div>
      </div>
    </section>
  );
};
