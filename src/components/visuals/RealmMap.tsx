import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import landAtlasRaw from 'world-atlas/land-110m.json';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Crosshair,
  Search,
  X,
  Globe,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers,
  SlidersHorizontal,
  Focus,
  Maximize2,
} from 'lucide-react';
import {
  AtlasGeometry,
  SharedBorderEdge,
  buildAtlasGeometry,
  createAtlasProjection,
  HISTORICAL_RIVERS,
  MAP_REGION_PRESETS,
  MOUNTAIN_RANGES,
} from '../../data/mapGeometry';
import {
  TRADE_COMMODITIES,
  TRADE_CORRIDORS,
  getCountyTradeCommodity,
} from '../../data/tradeNetwork';
import {
  ESSOS_CITY_LABELS,
  ESSOS_COAST_PATH,
  WESTEROS_FORESTS,
  WESTEROS_LAND_PATH,
  WESTEROS_LANDMARKS,
  WESTEROS_MARSHES,
  WESTEROS_MOUNTAINS,
  WESTEROS_PROJECTION,
  WESTEROS_REGION_PRESETS,
  WESTEROS_RIVERS,
  WESTEROS_ROADS,
  WESTEROS_SEA_LABELS,
  WESTEROS_WALL_PATH,
  WESTEROS_WALL_TOWERS,
} from '../../data/westerosGeography';
import { getTopLiegeId } from '../../engine/simulation';
import { County, GameState, MapMode, TitleTier } from '../../types/game';

interface RealmMapProps {
  state: GameState;
  mapMode: MapMode;
  onChangeMapMode: (mode: MapMode) => void;
  selectedCountyId: string | null;
  onSelectCounty: (countyId: string) => void;
  onOrderArmyMove?: (countyId: string) => void;
  isStartPicker?: boolean;
  highlightTier?: TitleTier;
}

const EMPIRE_COLORS: Record<string, string> = {
  emp_britannia: '#B8332A',
  emp_hispania: '#D4832A',
  emp_francia: '#2A5C9E',
  emp_italia: '#2C8A56',
  emp_hre: '#D6A82E',
  emp_wendish: '#8C3B5E',
  emp_scandinavia: '#367A96',
  emp_carpathia: '#70448A',
  emp_russia: '#2D6B48',
  emp_tartaria: '#855832',
  emp_byzantium: '#82286C',
  emp_maghreb: '#B86A28',
  emp_arabia: '#1E7A5F',
  emp_persia: '#C49222',
  emp_iron_throne: '#8C2520',
  emp_beyond_wall: '#5A788C',
};

const KINGDOM_COLORS: Record<string, string> = {
  king_ireland: '#2D8A4E',
  king_scotland: '#2E6299',
  king_england: '#C4382B',
  king_wales: '#9E2B42',
  king_castile: '#D99226',
  king_aragon: '#C94E28',
  king_portugal: '#287868',
  king_andalusia: '#1E7A50',
  king_france: '#2B5699',
  king_aquitaine: '#6B4894',
  king_burgundy: '#943052',
  king_italy: '#388E4A',
  king_sicily: '#C27429',
  king_germany: '#B89B34',
  king_bavaria: '#3B7EA8',
  king_bohemia: '#824678',
  king_poland: '#B53848',
  king_denmark: '#A62D38',
  king_sweden: '#296FA3',
  king_hungary: '#6B7E32',
  king_rus: '#2E6E49',
  king_khazaria: '#8C5B30',
  king_croatia: '#99476A',
  king_thrace: '#732968',
  king_greece: '#455A9E',
  king_maghreb: '#B56328',
  king_africa: '#28756E',
  king_egypt: '#C29427',
  king_jerusalem: '#D9C05B',
  king_syria: '#21704C',
  king_anatolia: '#94294A',
  king_armenia: '#A34832',
  king_arabia: '#1B6644',
  king_mesopotamia: '#3B7866',
  king_persia: '#C48E24',
  king_khorasan: '#784D8C',
  ws_k_north: '#6D7B87',
  ws_k_riverlands: '#2F669E',
  ws_k_vale: '#5D8BB8',
  ws_k_iron_islands: '#333C42',
  ws_k_westerlands: '#B8332A',
  ws_k_crownlands: '#9E6E24',
  ws_k_reach: '#3B8A49',
  ws_k_stormlands: '#C79B26',
  ws_k_dorne: '#C9612A',
  ws_k_nights_watch: '#252A30',
  ws_k_free_folk: '#6D8C96',
};

const FAITH_COLORS: Record<string, string> = {
  'Chalcedonian Christianity': '#B8332A',
  'Nicene Christianity': '#B8332A',
  'Oriental Orthodox': '#A8327D',
  Catholic: '#C9442E',
  Orthodox: '#8A2875',
  'Arian Christianity': '#3F72A8',
  'Sunni Islam': '#1D7856',
  'Ismaili Shia': '#3AA372',
  Zoroastrianism: '#D99824',
  'Germanic Paganism': '#706038',
  'Celtic Paganism': '#2F8A4E',
  Tengriism: '#7D4F30',
  'Arabian Monotheism': '#238C74',
  Judaism: '#356BA6',
};

const CULTURE_COLORS: Record<string, string> = {
  Roman: '#B8332A',
  'Roman-Greek': '#8C2D62',
  Greek: '#993875',
  'Greek-Anatolian': '#A33E6B',
  'Syriac-Greek': '#8A4870',
  'Aramaic-Greek': '#7D4E7D',
  'Egyptian-Greek': '#AD6E32',
  'Gallo-Roman': '#BA5238',
  'Hispano-Roman': '#C4622B',
  'Romano-British': '#BF4A42',
  'Romano-African': '#C27430',
  'Romano-Berber': '#B5813A',
  'Roman-Illyrian': '#A15442',
  'Roman-Vandal': '#9C5C32',
  'Frankish-Roman': '#486C9E',
  'Gothic-Roman': '#756199',
  Persian: '#D49824',
  Visigothic: '#3C6EA3',
  Ostrogothic: '#52809C',
  Frankish: '#2D609E',
  Burgundian: '#7C4D94',
  Vandalic: '#9C5F2D',
  Saxon: '#857834',
  Suebic: '#598A48',
  'Norse-Geat': '#3A7D96',
  Hunnic: '#7A4C2E',
  Gaelic: '#2D8A4E',
  Pictish: '#328A7A',
  Armenian: '#B34832',
  'Armenian-Arab': '#9C5F46',
  Georgian: '#85603F',
  Arab: '#1E7A56',
  'Gothic-Slavic': '#588254',
  'Anglo-Saxon': '#C24632',
  Norman: '#3668A3',
  French: '#265399',
  Occitan: '#75469E',
  Breton: '#308575',
  Dutch: '#CC7829',
  German: '#B39232',
  Czech: '#8C6842',
  Italian: '#388E4A',
  Castilian: '#D48A26',
  Catalan: '#C44E2B',
  Andalusian: '#238262',
  Danish: '#AD343A',
  Norwegian: '#3F76A6',
  Swedish: '#2E6299',
  Polish: '#B8394B',
  Hungarian: '#638C3B',
  Russian: '#2E7D4A',
  Cuman: '#82552F',
  Croatian: '#8C528A',
  Serbian: '#9E4B42',
  Bulgarian: '#6D7A3C',
  Turkish: '#21857A',
  'Egyptian-Arab': '#227D58',
  Berber: '#B0702D',
  'Berber-Arab': '#8C7235',
  Irish: '#2D8A4E',
  Scottish: '#306499',
  Welsh: '#4B8A3B',
  Northman: '#667582',
  Riverman: '#336BA3',
  Valeman: '#6092C4',
  Ironborn: '#3A434B',
  Westerman: '#B8332A',
  Crownlander: '#9C7228',
  Reachman: '#3D8C4D',
  Stormlander: '#C99F2B',
  Dornish: '#C95F28',
  'Free Folk': '#7294A3',
};

const RICH_PALETTE = [
  '#B8332A', '#2B5C9E', '#D49226', '#2D8A4E', '#7C4D94', '#1E7A5F',
  '#C45232', '#3A7D96', '#993875', '#6E8538', '#C96828', '#3F6EA8',
  '#8C5532', '#2C8A78', '#A67A28', '#82286C', '#4A8A45', '#B8425E',
  '#2E6E8A', '#AD5E2A', '#60529E', '#9C7B28', '#348262', '#BA3E3E',
];

const WORLD_W = 1000;
const WORLD_H = 620;
const WORLD_CX = 500;
const WORLD_CY = 310;
const CACHE_SCALE = 1.6;
const CACHE_W = Math.round(WORLD_W * CACHE_SCALE); // 1600
const CACHE_H = Math.round(WORLD_H * CACHE_SCALE); // 992
const RAD_LINES = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return { dx: Math.cos(rad) * 750, dy: Math.sin(rad) * 750 };
});

function hashColor(key: string): string {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return RICH_PALETTE[(hash >>> 0) % RICH_PALETTE.length];
}

function adjustHex(hex: string, key: string, strength: number): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 37 + key.charCodeAt(i)) >>> 0;
  }
  const rShift = (((hash % 7) - 3) * strength) | 0;
  const gShift = ((((hash >> 3) % 7) - 3) * strength) | 0;
  const bShift = ((((hash >> 6) % 7) - 3) * strength) | 0;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(22, Math.min(242, parseInt(clean.slice(0, 2), 16) + rShift));
  const g = Math.max(22, Math.min(242, parseInt(clean.slice(2, 4), 16) + gShift));
  const b = Math.max(22, Math.min(242, parseInt(clean.slice(4, 6), 16) + bShift));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function computePathBBox(pathD: string): BBox {
  const nums = pathD.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = parseFloat(nums[i]);
    const y = parseFloat(nums[i + 1]);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
}

const SHARED_PROJECTION = createAtlasProjection();

interface CompiledStaticGeo {
  landPath: string;
  graticulePath: string;
  riverPaths: string[];
  mountainNodes: { x: number; y: number }[];
  landPath2D: Path2D | null;
  gratPath2D: Path2D | null;
  riverPath2Ds: Path2D[];
}

let cachedStaticGeo: CompiledStaticGeo | null = null;
let cachedWesterosPaths: {
  landPath2D: Path2D | null;
  essosPath2D: Path2D | null;
  wallPath2D: Path2D | null;
  riverPath2Ds: Path2D[];
  roadPath2Ds: Path2D[];
} | null = null;

function createPath2D(d: string): Path2D | null {
  if (!d || typeof Path2D === 'undefined') return null;
  return new Path2D(d);
}

function getStaticGeography(): CompiledStaticGeo {
  if (cachedStaticGeo) return cachedStaticGeo;
  const pathGen = geoPath(SHARED_PROJECTION);
  const topology = landAtlasRaw as unknown as Topology<{ land: GeometryCollection }>;
  const landGeo = feature(topology, topology.objects.land);

  const visibleFeatures = landGeo.features.flatMap((f) => {
    const geoms =
      f.geometry.type === 'Polygon'
        ? [f.geometry.coordinates]
        : f.geometry.type === 'MultiPolygon'
        ? f.geometry.coordinates
        : [];
    return geoms
      .filter((poly) => {
        let minLon = 180;
        let maxLon = -180;
        let minLat = 90;
        let maxLat = -90;
        for (const ring of poly) {
          for (const [lon, lat] of ring) {
            if (lon < minLon) minLon = lon;
            if (lon > maxLon) maxLon = lon;
            if (lat < minLat) minLat = lat;
            if (lat > maxLat) maxLat = lat;
          }
        }
        return maxLon >= -28 && minLon <= 74 && maxLat >= 10 && minLat <= 76;
      })
      .map((coordinates) => ({
        type: 'Feature' as const,
        properties: {},
        geometry: { type: 'Polygon' as const, coordinates },
      }));
  });

  const rawLandD =
    visibleFeatures.length > 0
      ? pathGen({ type: 'FeatureCollection', features: visibleFeatures }) || ''
      : pathGen(landGeo) || '';
  const landD = rawLandD.replace(/(\d+\.\d)\d+/g, '$1');
  const gratD = (pathGen(geoGraticule10()) || '').replace(/(\d+\.\d)\d+/g, '$1');

  const riversD = HISTORICAL_RIVERS.map((pts) => {
    const projected = pts
      .map((ll) => SHARED_PROJECTION(ll))
      .filter((p): p is [number, number] => Boolean(p));
    if (projected.length < 2) return '';
    return `M ${projected.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L ')}`;
  }).filter(Boolean);

  const mtnNodes: { x: number; y: number }[] = [];
  for (const range of MOUNTAIN_RANGES) {
    for (const ll of range.peaks) {
      const pt = SHARED_PROJECTION(ll);
      if (pt) mtnNodes.push({ x: pt[0], y: pt[1] });
    }
  }

  cachedStaticGeo = {
    landPath: landD,
    graticulePath: gratD,
    riverPaths: riversD,
    mountainNodes: mtnNodes,
    landPath2D: createPath2D(landD),
    gratPath2D: createPath2D(gratD),
    riverPath2Ds: riversD.map((d) => createPath2D(d)).filter((p): p is Path2D => p !== null),
  };
  return cachedStaticGeo;
}

const WESTEROS_RIVER_PATHS = WESTEROS_RIVERS.map((pts) =>
  pts.length < 2 ? '' : `M ${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L ')}`
).filter(Boolean);

const WESTEROS_ROAD_PATHS = WESTEROS_ROADS.map((road) =>
  road.pts.length < 2 ? '' : `M ${road.pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L ')}`
).filter(Boolean);

function getWesterosPaths() {
  if (cachedWesterosPaths) return cachedWesterosPaths;
  cachedWesterosPaths = {
    landPath2D: createPath2D(WESTEROS_LAND_PATH),
    essosPath2D: createPath2D(ESSOS_COAST_PATH),
    wallPath2D: createPath2D(WESTEROS_WALL_PATH),
    riverPath2Ds: WESTEROS_RIVER_PATHS.map((d) => createPath2D(d)).filter((p): p is Path2D => p !== null),
    roadPath2Ds: WESTEROS_ROAD_PATHS.map((d) => createPath2D(d)).filter((p): p is Path2D => p !== null),
  };
  return cachedWesterosPaths;
}

interface HatchPatterns {
  occupied: CanvasPattern | null;
  terra: CanvasPattern | null;
}

let cachedPatterns: HatchPatterns | null = null;
function getHatchPatterns(ctx: CanvasRenderingContext2D): HatchPatterns {
  if (cachedPatterns) return cachedPatterns;
  // Occupied diagonal hatch (6x6 rotated 45deg)
  const occCanvas = document.createElement('canvas');
  occCanvas.width = 8;
  occCanvas.height = 8;
  const octx = occCanvas.getContext('2d');
  if (octx) {
    octx.strokeStyle = 'rgba(24, 13, 7, 0.65)';
    octx.lineWidth = 2.0;
    octx.beginPath();
    octx.moveTo(-2, 6);
    octx.lineTo(6, -2);
    octx.moveTo(2, 10);
    octx.lineTo(10, 2);
    octx.stroke();
  }
  // Terra incognita parchment hatch
  const terCanvas = document.createElement('canvas');
  terCanvas.width = 10;
  terCanvas.height = 10;
  const tctx = terCanvas.getContext('2d');
  if (tctx) {
    tctx.fillStyle = '#8C7757';
    tctx.fillRect(0, 0, 10, 10);
    tctx.strokeStyle = 'rgba(110, 91, 64, 0.45)';
    tctx.lineWidth = 1.2;
    tctx.beginPath();
    tctx.moveTo(0, 0);
    tctx.lineTo(10, 10);
    tctx.moveTo(-5, 5);
    tctx.lineTo(5, 15);
    tctx.moveTo(5, -5);
    tctx.lineTo(15, 5);
    tctx.stroke();
  }
  cachedPatterns = {
    occupied: ctx.createPattern(occCanvas, 'repeat'),
    terra: ctx.createPattern(terCanvas, 'repeat'),
  };
  return cachedPatterns;
}

interface AtlasBundle {
  atlas: AtlasGeometry;
  duchyCountMap: Record<string, number>;
  sameDuchyEdges: SharedBorderEdge[];
  duchyOuterEdges: SharedBorderEdge[];
  empireOuterEdges: SharedBorderEdge[];
  countyPath2Ds: Record<string, Path2D>;
  countyBBoxes: Record<string, BBox>;
  sameDuchyPath2D: Path2D | null;
  frontierPath2D: Path2D | null;
  empireAllPath2D: Path2D | null;
  tradeCorridorPaths: { color: string; dashed: boolean; path2D: Path2D }[];
}

const atlasBundleCache = new Map<string, AtlasBundle>();

function getCachedAtlasBundle(counties: Record<string, County>, isWesteros: boolean): AtlasBundle {
  const keys = Object.keys(counties);
  const sig = `${isWesteros ? 'ws2_' : 'eu_'}${keys.length}_${keys[0] || ''}_${keys[keys.length - 1] || ''}`;
  const hit = atlasBundleCache.get(sig);
  if (hit) return hit;

  const atlas = buildAtlasGeometry(counties, isWesteros ? WESTEROS_PROJECTION : SHARED_PROJECTION);
  const duchyCountMap: Record<string, number> = {};
  const countyPath2Ds: Record<string, Path2D> = {};
  const countyBBoxes: Record<string, BBox> = {};

  for (const c of Object.values(counties)) {
    duchyCountMap[c.duchyId] = (duchyCountMap[c.duchyId] || 0) + 1;
    const geo = atlas.counties[c.id];
    if (geo?.pathD) {
      const p2d = createPath2D(geo.pathD);
      if (p2d) countyPath2Ds[c.id] = p2d;
      countyBBoxes[c.id] = computePathBBox(geo.pathD);
    }
  }

  const sameDuchyEdges: SharedBorderEdge[] = [];
  const duchyOuterEdges: SharedBorderEdge[] = [];
  const empireOuterEdges: SharedBorderEdge[] = [];
  for (const e of atlas.sharedEdges) {
    if (e.sameDuchy) sameDuchyEdges.push(e);
    else if (e.sameKingdom) duchyOuterEdges.push(e);
    if (!e.sameEmpire) empireOuterEdges.push(e);
  }

  const sameDuchyJoinedD = sameDuchyEdges.map((e) => e.pathD).join(' ');
  const frontierJoinedD = atlas.frontierEdges.join(' ');
  const empireJoinedD = empireOuterEdges.map((e) => e.pathD).join(' ');

  const tradeCorridorPaths: { color: string; dashed: boolean; path2D: Path2D }[] = [];
  if (!isWesteros) {
    for (const corr of TRADE_CORRIDORS) {
      const pts = corr.stops
        .map((id) => atlas.counties[id]?.capXY)
        .filter((xy): xy is [number, number] => Boolean(xy));
      if (pts.length < 2) continue;
      const d = `M ${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L ')}`;
      const p2d = createPath2D(d);
      if (p2d) tradeCorridorPaths.push({ color: corr.color, dashed: corr.mode === 'sea', path2D: p2d });
    }
  }

  const bundle: AtlasBundle = {
    atlas,
    duchyCountMap,
    sameDuchyEdges,
    duchyOuterEdges,
    empireOuterEdges,
    countyPath2Ds,
    countyBBoxes,
    sameDuchyPath2D: createPath2D(sameDuchyJoinedD),
    frontierPath2D: createPath2D(frontierJoinedD),
    empireAllPath2D: createPath2D(empireJoinedD),
    tradeCorridorPaths,
  };
  atlasBundleCache.set(sig, bundle);
  return bundle;
}

interface MarchHitRect {
  countyId: string;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const RealmMapInner: React.FC<RealmMapProps> = ({
  state,
  mapMode,
  onChangeMapMode,
  selectedCountyId,
  onSelectCounty,
  onOrderArmyMove,
  isStartPicker = false,
  highlightTier = 'kingdom',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseCacheCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseCacheDirtyRef = useRef<boolean>(true);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    origPanX: number;
    origPanY: number;
    pinchDist: number;
    origZoom: number;
    anchorWorldX: number;
    anchorWorldY: number;
  } | null>(null);
  const didDragRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isWheelingRef = useRef(false);
  const capturedPointerIdRef = useRef<number | null>(null);
  const rafDrawRef = useRef<number | null>(null);
  const commitTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; countyId: string }>({ time: 0, countyId: '' });
  const marchHitRectsRef = useRef<MarchHitRect[]>([]);

  const [zoomUi, setZoomUi] = useState(1.06);
  const viewRef = useRef({ zoom: 1.06, panX: 0, panY: 0 });
  const containerSizeRef = useRef({ width: 1000, height: 620 });
  const [containerMeasured, setContainerMeasured] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const didInitFrameRef = useRef(false);
  const [hoveredCountyId, setHoveredCountyId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [overviewTab, setOverviewTab] = useState<'religion' | 'culture' | 'legend'>(
    state.noFaithSystem ? 'culture' : 'religion'
  );
  const [highlightedTraitKey, setHighlightedTraitKey] = useState<{ kind: 'religion' | 'culture'; value: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [selectedPresetZoom, setSelectedPresetZoom] = useState<number>(2.1);

  const isWesteros = state.eraId === 'agot';
  const projection = isWesteros ? WESTEROS_PROJECTION : SHARED_PROJECTION;
  const eurasiaGeo = getStaticGeography();
  const westerosPaths = isWesteros ? getWesterosPaths() : null;
  const landPath2D = isWesteros ? westerosPaths!.landPath2D : eurasiaGeo.landPath2D;
  const riverPath2Ds = isWesteros ? westerosPaths!.riverPath2Ds : eurasiaGeo.riverPath2Ds;
  const mountainNodes = isWesteros ? WESTEROS_MOUNTAINS : eurasiaGeo.mountainNodes;
  const regionPresets = isWesteros ? WESTEROS_REGION_PRESETS : MAP_REGION_PRESETS;

  const bundle = useMemo(
    () => getCachedAtlasBundle(state.counties, isWesteros),
    [state.counties, isWesteros]
  );
  const { atlas, duchyCountMap, duchyOuterEdges, countyPath2Ds, countyBBoxes } = bundle;

  const countiesList = useMemo(() => Object.values(state.counties), [state.counties]);

  const topLiegeByCounty = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of countiesList) {
      map[c.id] = getTopLiegeId(state, c.holderId);
    }
    return map;
  }, [countiesList, state.characters]);

  const realmCentroids = useMemo(() => {
    const accum: Record<string, { name: string; sx: number; sy: number; count: number }> = {};
    for (const c of countiesList) {
      const geo = atlas.counties[c.id];
      if (!geo) continue;
      const topId = topLiegeByCounty[c.id];
      const topChar = state.characters[topId];
      if (!accum[topId]) {
        accum[topId] = {
          name: (topChar?.primaryTitle || c.deJureKingdom)
            .replace(/^(Kingdom|Empire|Caliphate|Sultanate|Emirate|Sheikhdom|Shahdom|Satrapy|Marzbanate|Duchy|County) of\s+/i, '')
            .toUpperCase(),
          sx: 0,
          sy: 0,
          count: 0,
        };
      }
      accum[topId].sx += geo.capXY[0];
      accum[topId].sy += geo.capXY[1];
      accum[topId].count += 1;
    }
    return Object.entries(accum)
      .filter(([, d]) => d.count >= 2)
      .map(([id, d]) => ({
        id,
        name: d.name,
        x: d.sx / d.count,
        y: d.sy / d.count,
        countyCount: d.count,
      }));
  }, [countiesList, state.characters, atlas.counties, topLiegeByCounty]);

  const { religionBreakdown, cultureBreakdown, totalCounties } = useMemo(() => {
    const relMap: Record<string, number> = {};
    const culMap: Record<string, number> = {};
    for (const c of countiesList) {
      relMap[c.faith] = (relMap[c.faith] || 0) + 1;
      culMap[c.culture] = (culMap[c.culture] || 0) + 1;
    }
    const relList = Object.entries(relMap)
      .map(([name, count]) => ({ name, count, color: FAITH_COLORS[name] || hashColor(name) }))
      .sort((a, b) => b.count - a.count);
    const culList = Object.entries(culMap)
      .map(([name, count]) => ({ name, count, color: CULTURE_COLORS[name] || hashColor(name) }))
      .sort((a, b) => b.count - a.count);
    return { religionBreakdown: relList, cultureBreakdown: culList, totalCounties: countiesList.length || 1 };
  }, [countiesList]);

  const hierarchyCounts = useMemo(() => {
    const empires = new Set<string>();
    const kingdoms = new Set<string>();
    const duchies = new Set<string>();
    for (const c of countiesList) {
      empires.add(c.deJureEmpireId);
      kingdoms.add(c.deJureKingdomId);
      duchies.add(c.duchyId);
    }
    return { empires: empires.size, kingdoms: kingdoms.size, duchies: duchies.size, counties: countiesList.length };
  }, [countiesList]);

  const eraEmpireNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of countiesList) {
      if (!m[c.deJureEmpireId]) m[c.deJureEmpireId] = c.deJureEmpireName;
    }
    return m;
  }, [countiesList]);

  const kingdomEdges = useMemo(
    () =>
      atlas.sharedEdges.filter(
        (e) => (!e.sameKingdom && e.sameEmpire) || topLiegeByCounty[e.aId] !== topLiegeByCounty[e.bId]
      ),
    [atlas.sharedEdges, topLiegeByCounty]
  );

  const plagueCountySet = useMemo(
    () => new Set(state.plague?.countyIds || []),
    [state.plague?.countyIds]
  );

  const { focusCountySet, focusBounds } = useMemo(() => {
    const core = new Set<string>();
    const withNeighbors = new Set<string>();
    if (isStartPicker && selectedCountyId && state.counties[selectedCountyId]) {
      const sel = state.counties[selectedCountyId];
      for (const c of countiesList) {
        if (c.duchyId === sel.duchyId) {
          core.add(c.id);
          withNeighbors.add(c.id);
          for (const nid of c.neighbors) withNeighbors.add(nid);
        }
      }
    } else {
      const playerTopId = getTopLiegeId(state, state.playerId);
      for (const c of countiesList) {
        const isOwned = topLiegeByCounty[c.id] === playerTopId || c.holderId === state.playerId;
        if (isOwned) {
          core.add(c.id);
          withNeighbors.add(c.id);
          for (const nid of c.neighbors) withNeighbors.add(nid);
        }
      }
      if (core.size === 0 && selectedCountyId && state.counties[selectedCountyId]) {
        core.add(selectedCountyId);
        withNeighbors.add(selectedCountyId);
        for (const nid of state.counties[selectedCountyId].neighbors) withNeighbors.add(nid);
      }
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const refIds = core.size > 0 ? Array.from(core) : Array.from(withNeighbors);
    for (const id of refIds) {
      const geo = atlas.counties[id];
      if (!geo) continue;
      const [x, y] = geo.capXY;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (!Number.isFinite(minX)) {
      return { focusCountySet: withNeighbors, focusBounds: null as null | { cx: number; cy: number; w: number; h: number } };
    }
    return {
      focusCountySet: withNeighbors,
      focusBounds: {
        cx: (minX + maxX) * 0.5,
        cy: (minY + maxY) * 0.5,
        w: Math.max(95, maxX - minX + 120),
        h: Math.max(95, maxY - minY + 120),
      },
    };
  }, [countiesList, state.counties, state.playerId, isStartPicker, selectedCountyId, topLiegeByCounty, atlas.counties]);

  const playerArmy = useMemo(
    () => Object.values(state.armies).find((a) => a.ownerId === state.playerId),
    [state.armies, state.playerId]
  );
  const raisedNeighborSet = useMemo(() => {
    if (!playerArmy?.isRaised) return new Set<string>();
    const c = state.counties[playerArmy.countyId];
    return new Set(c ? c.neighbors : []);
  }, [playerArmy?.isRaised, playerArmy?.countyId, state.counties]);

  const selectedCountyObj = selectedCountyId ? state.counties[selectedCountyId] : null;
  const hoveredCountyObj = hoveredCountyId ? state.counties[hoveredCountyId] : null;
  const selectedTopLiegeId = selectedCountyObj ? topLiegeByCounty[selectedCountyObj.id] : null;

  const borderPath2Ds = useMemo(() => {
    const selDuchyId = selectedCountyObj?.duchyId || null;
    const selKingdomId = selectedCountyObj?.deJureKingdomId || null;
    let duchyNormal = '';
    let duchySelected = '';
    for (const e of duchyOuterEdges) {
      const hit =
        selDuchyId !== null &&
        (state.counties[e.aId]?.duchyId === selDuchyId || state.counties[e.bId]?.duchyId === selDuchyId);
      if (hit) duchySelected += e.pathD + ' ';
      else duchyNormal += e.pathD + ' ';
    }
    let kingdomNormal = '';
    let kingdomSov = '';
    let kingdomGold = '';
    let kingdomSelectedGold = '';
    for (const e of kingdomEdges) {
      const isSovDiff = topLiegeByCounty[e.aId] !== topLiegeByCounty[e.bId];
      const hit =
        selKingdomId !== null &&
        (state.counties[e.aId]?.deJureKingdomId === selKingdomId ||
          state.counties[e.bId]?.deJureKingdomId === selKingdomId);
      if (isSovDiff && mapMode === 'realm') kingdomSov += e.pathD + ' ';
      else kingdomNormal += e.pathD + ' ';
      if (hit) kingdomSelectedGold += e.pathD + ' ';
      else if (mapMode === 'kingdom' || (mapMode === 'realm' && isSovDiff)) kingdomGold += e.pathD + ' ';
    }
    return {
      duchyNormal: createPath2D(duchyNormal),
      duchySelected: createPath2D(duchySelected),
      kingdomNormal: createPath2D(kingdomNormal),
      kingdomSov: createPath2D(kingdomSov),
      kingdomGold: createPath2D(kingdomGold),
      kingdomSelectedGold: createPath2D(kingdomSelectedGold),
    };
  }, [duchyOuterEdges, kingdomEdges, selectedCountyObj?.duchyId, selectedCountyObj?.deJureKingdomId, state.counties, topLiegeByCounty, mapMode]);

  const countyRenderMeta = useMemo(() => {
    const fills: Record<string, { color: string; opacity: number }> = {};
    for (const county of countiesList) {
      let color: string;
      if (mapMode === 'county') {
        color = adjustHex(hashColor(county.id), county.id + '_c', 11);
      } else if (mapMode === 'duchy') {
        color = adjustHex(hashColor(county.duchyId), county.id, 4);
      } else if (mapMode === 'kingdom') {
        color = adjustHex(KINGDOM_COLORS[county.deJureKingdomId] || hashColor(county.deJureKingdomId), county.duchyId, 3);
      } else if (mapMode === 'empire') {
        color = adjustHex(EMPIRE_COLORS[county.deJureEmpireId] || hashColor(county.deJureEmpireId), county.deJureKingdomId, 3);
      } else if (mapMode === 'realm') {
        const topId = topLiegeByCounty[county.id];
        const topChar = state.characters[topId];
        const dyn = topChar ? state.dynasties[topChar.dynastyId] : null;
        color = adjustHex(dyn?.color || hashColor(topId), county.id, 4);
      } else if (mapMode === 'trade') {
        color = adjustHex(TRADE_COMMODITIES[getCountyTradeCommodity(county)].color, county.id, 3);
      } else if (mapMode === 'religion') {
        color = FAITH_COLORS[county.faith] || hashColor(county.faith);
      } else if (mapMode === 'culture') {
        color = CULTURE_COLORS[county.culture] || hashColor(county.culture);
      } else if (mapMode === 'development') {
        color =
          county.development >= 26
            ? '#E0A824'
            : county.development >= 20
            ? '#9BBE3B'
            : county.development >= 14
            ? '#3E946B'
            : county.development >= 9
            ? '#3B6F85'
            : '#594C42';
      } else {
        color = county.control >= 90 ? '#2D8A4E' : county.control >= 75 ? '#D49828' : '#B8332A';
      }

      const matchesFilter =
        !highlightedTraitKey ||
        (highlightedTraitKey.kind === 'religion' && county.faith === highlightedTraitKey.value) ||
        (highlightedTraitKey.kind === 'culture' && county.culture === highlightedTraitKey.value);
      const inFocus = !focusMode || focusCountySet.has(county.id);
      const isSelected = county.id === selectedCountyId;
      let isTierLit = false;
      if (selectedCountyObj) {
        if (!isStartPicker) {
          isTierLit = county.id === selectedCountyObj.id || county.duchyId === selectedCountyObj.duchyId;
        } else if (highlightTier === 'county') {
          isTierLit = county.id === selectedCountyObj.id;
        } else if (highlightTier === 'duchy') {
          isTierLit = county.duchyId === selectedCountyObj.duchyId;
        } else if (highlightTier === 'kingdom') {
          isTierLit = county.deJureKingdomId === selectedCountyObj.deJureKingdomId;
        } else {
          isTierLit =
            topLiegeByCounty[county.id] === selectedTopLiegeId ||
            county.deJureEmpireId === selectedCountyObj.deJureEmpireId;
        }
      }

      let opacity = 0.93;
      if (!matchesFilter) opacity = 0.36;
      else if (!inFocus) opacity = 0.56;
      else if (isSelected) opacity = 1.0;
      else if (isTierLit) opacity = 0.97;
      else if (isStartPicker && selectedCountyObj) opacity = 0.85;

      fills[county.id] = { color, opacity };
    }
    return fills;
  }, [
    countiesList,
    mapMode,
    topLiegeByCounty,
    state.characters,
    state.dynasties,
    highlightedTraitKey,
    focusMode,
    focusCountySet,
    selectedCountyId,
    selectedCountyObj,
    isStartPicker,
    highlightTier,
    selectedTopLiegeId,
  ]);

  // Draw the static/base terrain + provinces + borders (used either into the 1600x992 cache OR live at high zoom!)
  const renderBaseWorld = useCallback(
    (ctx: CanvasRenderingContext2D, zForWidths: number) => {
      const patterns = getHatchPatterns(ctx);
      const borderScale = 1 / Math.pow(Math.max(0.8, zForWidths), 0.58);
      const invZoom = 1 / Math.pow(Math.max(0.8, zForWidths), 0.72);

      // 1. Portolan radiating rhumb lines
      ctx.save();
      ctx.strokeStyle = 'rgba(41, 60, 64, 0.42)';
      ctx.lineWidth = 0.55 * borderScale;
      ctx.beginPath();
      for (const r of RAD_LINES) {
        ctx.moveTo(105 - r.dx, 420 - r.dy);
        ctx.lineTo(105 + r.dx, 420 + r.dy);
        ctx.moveTo(610 - r.dx, 390 - r.dy);
        ctx.lineTo(610 + r.dx, 390 + r.dy);
      }
      ctx.stroke();

      // 2. Antique sea graticule (Eurasia)
      if (!isWesteros && eurasiaGeo.gratPath2D) {
        ctx.strokeStyle = 'rgba(133, 161, 163, 0.28)';
        ctx.lineWidth = 0.45 * borderScale;
        ctx.stroke(eurasiaGeo.gratPath2D);
      }

      // 3. Coastal glow contour
      if (landPath2D) {
        ctx.strokeStyle = 'rgba(107, 142, 146, 0.42)';
        ctx.lineWidth = 7 * borderScale;
        ctx.lineJoin = 'round';
        ctx.stroke(landPath2D);
      }

      // 4. Decorative Western Essos across Narrow Sea (AGOT)
      if (isWesteros && westerosPaths?.essosPath2D) {
        ctx.save();
        ctx.strokeStyle = 'rgba(54, 80, 85, 0.5)';
        ctx.lineWidth = 9 * borderScale;
        ctx.lineJoin = 'round';
        ctx.stroke(westerosPaths.essosPath2D);
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = patterns.terra || '#8C7757';
        ctx.fill(westerosPaths.essosPath2D);
        ctx.strokeStyle = '#24150A';
        ctx.lineWidth = 1.2 * borderScale;
        ctx.stroke(westerosPaths.essosPath2D);
        ctx.restore();
      }

      // 5. Shaded outer wasteland base
      if (landPath2D) {
        ctx.fillStyle = patterns.terra || '#8C7757';
        ctx.fill(landPath2D);

        // 6. Clip provinces cleanly to coastline (single GPU clip per bake, ZERO clip during panning!)
        ctx.save();
        ctx.clip(landPath2D);

        // 6a. Voronoi provinces
        for (const county of countiesList) {
          const p2d = countyPath2Ds[county.id];
          const meta = countyRenderMeta[county.id];
          if (!p2d || !meta) continue;
          ctx.globalAlpha = meta.opacity;
          ctx.fillStyle = meta.color;
          ctx.fill(p2d);
          ctx.strokeStyle = meta.color;
          ctx.lineWidth = 0.45 * borderScale;
          ctx.stroke(p2d);

          if (!isStartPicker && county.occupiedByWarId && patterns.occupied) {
            ctx.globalAlpha = 1;
            ctx.fillStyle = patterns.occupied;
            ctx.fill(p2d);
          }
        }
        ctx.globalAlpha = 1;

        // 6b. Micro-terrain (forests & hills)
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#183016';
        ctx.strokeStyle = '#1E120A';
        ctx.lineWidth = 0.8 * borderScale;
        for (const county of countiesList) {
          const geo = atlas.counties[county.id];
          if (!geo) continue;
          const [cx, cy] = geo.capXY;
          if (county.terrain === 'forest') {
            ctx.beginPath();
            ctx.moveTo(cx + 7, cy + 1);
            ctx.lineTo(cx + 9.5, cy + 6);
            ctx.lineTo(cx + 4.5, cy + 6);
            ctx.closePath();
            ctx.moveTo(cx + 11, cy + 2.5);
            ctx.lineTo(cx + 13.2, cy + 6.5);
            ctx.lineTo(cx + 8.8, cy + 6.5);
            ctx.closePath();
            ctx.fill();
          } else if (county.terrain === 'hills') {
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy + 6);
            ctx.quadraticCurveTo(cx - 4, cy + 2, cx, cy + 6);
            ctx.quadraticCurveTo(cx + 4, cy + 2, cx + 8, cy + 6);
            ctx.stroke();
          }
        }

        // 6c. Major illuminated mountain chains
        ctx.globalAlpha = 0.65;
        const mScale = 1 / Math.pow(Math.max(0.8, zForWidths), 0.55);
        for (const m of mountainNodes) {
          ctx.beginPath();
          ctx.moveTo(m.x - 4 * mScale, m.y + 3 * mScale);
          ctx.lineTo(m.x, m.y - 4 * mScale);
          ctx.lineTo(m.x + 4 * mScale, m.y + 3 * mScale);
          ctx.closePath();
          ctx.fillStyle = '#B59B74';
          ctx.fill();
          ctx.strokeStyle = '#24150A';
          ctx.lineWidth = 0.7 * mScale;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(m.x, m.y - 4 * mScale);
          ctx.lineTo(m.x + 4 * mScale, m.y + 3 * mScale);
          ctx.lineTo(m.x + 0.5 * mScale, m.y + 3 * mScale);
          ctx.closePath();
          ctx.fillStyle = '#634B31';
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 6d. Historical rivers (subtle halo + deep river stroke)
        if (isWesteros) {
          ctx.strokeStyle = 'rgba(22, 54, 70, 0.35)';
          ctx.lineWidth = 2.6 * borderScale;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (const rp of riverPath2Ds) {
            ctx.stroke(rp);
          }
        }
        ctx.strokeStyle = 'rgba(46, 107, 132, 0.9)';
        ctx.lineWidth = (isWesteros ? 1.75 : 1.65) * borderScale;
        ctx.lineCap = 'round';
        for (const rp of riverPath2Ds) {
          ctx.stroke(rp);
        }

        // 6d-2. Westeros Cartography: named forests, Neck marshes, and royal roads
        if (isWesteros) {
          // Forest canopy silhouettes
          ctx.save();
          ctx.globalAlpha = 0.48;
          ctx.fillStyle = '#183319';
          for (const ft of WESTEROS_FORESTS) {
            ctx.beginPath();
            ctx.moveTo(ft.x, ft.y - 4.2 * mScale);
            ctx.lineTo(ft.x + 3.0 * mScale, ft.y + 1.8 * mScale);
            ctx.lineTo(ft.x - 3.0 * mScale, ft.y + 1.8 * mScale);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(ft.x + 2.4 * mScale, ft.y - 2.6 * mScale);
            ctx.lineTo(ft.x + 4.8 * mScale, ft.y + 2.2 * mScale);
            ctx.lineTo(ft.x + 0.2 * mScale, ft.y + 2.2 * mScale);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Marsh tufts in The Neck
          ctx.save();
          ctx.globalAlpha = 0.52;
          ctx.strokeStyle = '#25422D';
          ctx.lineWidth = 0.75 * mScale;
          for (const ms of WESTEROS_MARSHES) {
            ctx.beginPath();
            ctx.moveTo(ms.x - 4 * mScale, ms.y);
            ctx.lineTo(ms.x + 4 * mScale, ms.y);
            ctx.moveTo(ms.x - 2 * mScale, ms.y);
            ctx.lineTo(ms.x - 3 * mScale, ms.y - 2.8 * mScale);
            ctx.moveTo(ms.x + 1 * mScale, ms.y);
            ctx.lineTo(ms.x + 2 * mScale, ms.y - 3.0 * mScale);
            ctx.stroke();
          }
          ctx.restore();

          // Royal Roads (Kingsroad, Roseroad, Goldroad, Ocean Road, High Road, Boneway)
          if (westerosPaths?.roadPath2Ds.length) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.setLineDash([3.2 * borderScale, 2.2 * borderScale]);
            ctx.strokeStyle = 'rgba(34, 20, 10, 0.58)';
            ctx.lineWidth = 1.9 * borderScale;
            for (const road of westerosPaths.roadPath2Ds) {
              ctx.stroke(road);
            }
            ctx.strokeStyle = 'rgba(235, 206, 146, 0.85)';
            ctx.lineWidth = 0.95 * borderScale;
            for (const road of westerosPaths.roadPath2Ds) {
              ctx.stroke(road);
            }
            ctx.restore();
          }
        }

        // 6e. 4-Tier Hierarchical Borders (single batched strokes!)
        ctx.lineCap = 'round';
        const countyBorderOpacity =
          mapMode === 'county' ? 0.88 : mapMode === 'duchy' ? 0.42 : zForWidths >= 1.3 ? 0.52 : 0.35;
        const countyBorderWidth = (mapMode === 'county' ? 1.25 : 0.7) * borderScale;
        const duchyBorderWidth = (mapMode === 'duchy' ? 2.9 : mapMode === 'county' ? 2.35 : 1.95) * borderScale;
        const kingdomBorderWidth = (mapMode === 'kingdom' ? 3.2 : 2.4) * borderScale;
        const empireBorderWidth = (mapMode === 'empire' ? 3.9 : 2.85) * borderScale;

        if (bundle.sameDuchyPath2D) {
          ctx.save();
          ctx.strokeStyle = `rgba(18, 10, 5, ${countyBorderOpacity})`;
          ctx.lineWidth = countyBorderWidth;
          if (mapMode !== 'county') ctx.setLineDash([2.8 * borderScale, 1.6 * borderScale]);
          ctx.stroke(bundle.sameDuchyPath2D);
          ctx.restore();
        }
        if (borderPath2Ds.duchyNormal) {
          ctx.strokeStyle = 'rgba(18, 10, 5, 0.9)';
          ctx.lineWidth = duchyBorderWidth;
          ctx.stroke(borderPath2Ds.duchyNormal);
        }
        if (borderPath2Ds.duchySelected) {
          ctx.strokeStyle = '#FFE28A';
          ctx.lineWidth = duchyBorderWidth * 1.3;
          ctx.stroke(borderPath2Ds.duchySelected);
        }
        if (borderPath2Ds.kingdomNormal) {
          ctx.strokeStyle = 'rgba(13, 6, 3, 0.96)';
          ctx.lineWidth = kingdomBorderWidth;
          ctx.stroke(borderPath2Ds.kingdomNormal);
        }
        if (borderPath2Ds.kingdomSov) {
          ctx.strokeStyle = 'rgba(13, 6, 3, 0.96)';
          ctx.lineWidth = kingdomBorderWidth * 1.15;
          ctx.stroke(borderPath2Ds.kingdomSov);
        }
        if (borderPath2Ds.kingdomGold) {
          ctx.strokeStyle = 'rgba(223, 190, 111, 0.55)';
          ctx.lineWidth = 0.85 * borderScale;
          ctx.stroke(borderPath2Ds.kingdomGold);
        }
        if (borderPath2Ds.kingdomSelectedGold) {
          ctx.strokeStyle = 'rgba(255, 240, 179, 0.92)';
          ctx.lineWidth = 0.85 * borderScale;
          ctx.stroke(borderPath2Ds.kingdomSelectedGold);
        }
        if (bundle.empireAllPath2D) {
          ctx.strokeStyle = 'rgba(10, 5, 2, 0.98)';
          ctx.lineWidth = empireBorderWidth;
          ctx.stroke(bundle.empireAllPath2D);
          ctx.strokeStyle = mapMode === 'empire' ? 'rgba(236, 201, 104, 0.92)' : 'rgba(236, 201, 104, 0.6)';
          ctx.lineWidth = 1.15 * borderScale;
          ctx.stroke(bundle.empireAllPath2D);
        }
        if (bundle.frontierPath2D) {
          ctx.strokeStyle = 'rgba(28, 16, 7, 0.78)';
          ctx.lineWidth = 1.65 * borderScale;
          ctx.stroke(bundle.frontierPath2D);
        }

        ctx.restore(); // end land clip

        // 7. Crisp coastline ink border
        ctx.strokeStyle = '#180E07';
        ctx.lineWidth = 1.45 * borderScale;
        ctx.lineJoin = 'round';
        ctx.stroke(landPath2D);
      }

      // 8. The Wall & Watchtowers (AGOT)
      if (isWesteros && westerosPaths?.wallPath2D) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(18, 33, 46, 0.88)';
        ctx.lineWidth = 5.6 * borderScale;
        ctx.stroke(westerosPaths.wallPath2D);
        ctx.strokeStyle = 'rgba(220, 238, 255, 0.97)';
        ctx.lineWidth = 3.4 * borderScale;
        ctx.stroke(westerosPaths.wallPath2D);
        ctx.setLineDash([4 * borderScale, 2 * borderScale]);
        ctx.strokeStyle = 'rgba(126, 196, 232, 0.92)';
        ctx.lineWidth = 1.2 * borderScale;
        ctx.stroke(westerosPaths.wallPath2D);
        ctx.setLineDash([]);
        // Bastion watchtower markers along the Wall
        for (const wt of WESTEROS_WALL_TOWERS) {
          const s = 2.0 * borderScale;
          ctx.fillStyle = '#1B2A38';
          ctx.fillRect(wt.x - s, wt.y - s, s * 2, s * 2);
          ctx.strokeStyle = '#DCEEFF';
          ctx.lineWidth = 0.7 * borderScale;
          ctx.strokeRect(wt.x - s, wt.y - s, s * 2, s * 2);
        }
        ctx.restore();
      }

      // 9. Static Trade Corridors (when trade mode)
      if (mapMode === 'trade' && !isWesteros) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const c of bundle.tradeCorridorPaths) {
          ctx.setLineDash(c.dashed ? [5 * borderScale, 3.5 * borderScale] : []);
          ctx.strokeStyle = 'rgba(24, 14, 7, 0.65)';
          ctx.lineWidth = 3.1 * borderScale;
          ctx.stroke(c.path2D);
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1.7 * borderScale;
          ctx.stroke(c.path2D);
        }
        ctx.restore();
      }

      // Suppress unused warning on invZoom
      void invZoom;
      ctx.restore();
    },
    [
      isWesteros,
      eurasiaGeo,
      landPath2D,
      westerosPaths,
      countiesList,
      countyPath2Ds,
      countyRenderMeta,
      isStartPicker,
      atlas,
      mountainNodes,
      riverPath2Ds,
      mapMode,
      bundle,
      borderPath2Ds,
    ]
  );

  // Mark base cache dirty whenever visual state that changes the base map updates
  useEffect(() => {
    baseCacheDirtyRef.current = true;
  }, [renderBaseWorld]);

  // Ref for live draw callback so pointer/wheel handlers always draw the freshest state without re-binding listeners
  const drawFrameRef = useRef<() => void>(() => {});

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = containerSizeRef.current;
    if (width < 10 || height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { zoom: z, panX, panY } = viewRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const scale = coverScale * z;
    const tx = width * 0.5 + panX * coverScale;
    const ty = height * 0.5 + panY * coverScale;
    const invZoom = 1 / Math.pow(Math.max(0.8, z), 0.72);
    const borderScale = 1 / Math.pow(Math.max(0.8, z), 0.58);

    // Ensure cached base canvas is baked (1600x992, takes ~4-8ms ONCE when mapMode/era/selection changes!)
    if (!baseCacheCanvasRef.current) {
      baseCacheCanvasRef.current = document.createElement('canvas');
      baseCacheCanvasRef.current.width = CACHE_W;
      baseCacheCanvasRef.current.height = CACHE_H;
      baseCacheDirtyRef.current = true;
    }
    const cacheCanvas = baseCacheCanvasRef.current;
    if (baseCacheDirtyRef.current) {
      const cctx = cacheCanvas.getContext('2d');
      if (cctx) {
        cctx.setTransform(1, 0, 0, 1, 0, 0);
        cctx.clearRect(0, 0, CACHE_W, CACHE_H);
        cctx.setTransform(CACHE_SCALE, 0, 0, CACHE_SCALE, 0, 0);
        renderBaseWorld(cctx, 1.35);
      }
      baseCacheDirtyRef.current = false;
    }

    // Clear main canvas (transparent so seamless CSS radial ocean gradient shines edge-to-edge!)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, targetW, targetH);

    // Apply exact world->screen camera matrix
    ctx.setTransform(
      dpr * scale,
      0,
      0,
      dpr * scale,
      dpr * (tx - WORLD_CX * scale),
      dpr * (ty - WORLD_CY * scale)
    );

    // FAST PATH: Blit cached world bitmap (<0.3ms!) during all gestures & normal zoom <= 2.0
    // CRISP PATH: When idle and zoomed > 2.0, draw live vector Path2Ds so borders stay razor sharp up to 800%!
    const useLiveVectors = !isDraggingRef.current && !isWheelingRef.current && z > 2.05;
    if (useLiveVectors) {
      renderBaseWorld(ctx, z);
    } else {
      ctx.drawImage(cacheCanvas, 0, 0, WORLD_W, WORLD_H);
    }

    // Highlighted hovered & selected county crisp borders
    if (hoveredCountyObj && countyPath2Ds[hoveredCountyObj.id]) {
      ctx.save();
      if (landPath2D) ctx.clip(landPath2D);
      ctx.fillStyle = 'rgba(255, 253, 242, 0.14)';
      ctx.fill(countyPath2Ds[hoveredCountyObj.id]);
      ctx.restore();
    }
    if (selectedCountyObj && countyPath2Ds[selectedCountyObj.id]) {
      ctx.save();
      if (landPath2D) ctx.clip(landPath2D);
      ctx.strokeStyle = '#FFFDF2';
      ctx.lineWidth = 2.5 * borderScale;
      ctx.stroke(countyPath2Ds[selectedCountyObj.id]);
      ctx.restore();
    }

    // Essos italic water/continent labels & Free Cities (AGOT)
    if (isWesteros) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(230, 210, 174, 0.68)';
      ctx.font = `italic 600 ${Math.max(5, 11 * invZoom).toFixed(1)}px Cinzel, Georgia, serif`;
      ctx.fillText('ESSOS', 918, 326);
      ctx.fillStyle = 'rgba(217, 195, 154, 0.62)';
      ctx.font = `italic 600 ${Math.max(4, 6.2 * invZoom).toFixed(1)}px Cinzel, Georgia, serif`;
      ctx.fillText('FREE CITIES', 912, 348);

      // Free City pin dots & labels
      for (const ec of ESSOS_CITY_LABELS) {
        ctx.beginPath();
        ctx.arc(ec.x, ec.y, 1.8 * invZoom, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(223, 190, 111, 0.78)';
        ctx.fill();
        ctx.font = `italic 600 ${Math.max(3.6, 5.2 * invZoom).toFixed(1)}px Cinzel, Georgia, serif`;
        ctx.fillStyle = 'rgba(244, 228, 196, 0.78)';
        ctx.fillText(ec.name, ec.x + (ec.name === 'Tyrosh' ? 0 : 12 * invZoom), ec.y + (ec.name === 'Tyrosh' ? -6 * invZoom : 0.5 * invZoom));
      }

      // Landmark gold crown/tower rings when moderately zoomed
      if (z >= 1.45) {
        for (const lm of WESTEROS_LANDMARKS) {
          const r = (lm.kind === 'capital' ? 4.4 : 3.2) * invZoom;
          ctx.beginPath();
          ctx.arc(lm.x, lm.y, r, 0, Math.PI * 2);
          ctx.strokeStyle = lm.kind === 'capital' ? 'rgba(255, 226, 138, 0.92)' : 'rgba(223, 190, 111, 0.55)';
          ctx.lineWidth = (lm.kind === 'capital' ? 1.2 : 0.8) * invZoom;
          ctx.stroke();
        }
      }

      // Road label along Kingsroad when zoomed in
      if (z >= 1.8) {
        ctx.font = `italic 600 ${Math.max(3.6, 4.6 * invZoom).toFixed(1)}px Cinzel, Georgia, serif`;
        ctx.fillStyle = 'rgba(245, 224, 178, 0.78)';
        ctx.strokeStyle = 'rgba(20, 12, 6, 0.82)';
        ctx.lineWidth = 1.4 * invZoom;
        ctx.strokeText('Kingsroad', 494, 212);
        ctx.fillText('Kingsroad', 494, 212);
        ctx.strokeText('Roseroad', 498, 444);
        ctx.fillText('Roseroad', 498, 444);
        ctx.strokeText('Goldroad', 498, 398);
        ctx.fillText('Goldroad', 498, 398);
      }

      ctx.font = `700 ${Math.max(4, 5.8 * invZoom).toFixed(1)}px Cinzel, Georgia, serif`;
      ctx.strokeStyle = '#10212E';
      ctx.lineWidth = 1.8 * invZoom;
      ctx.lineJoin = 'round';
      ctx.strokeText('THE WALL', 488, 93);
      ctx.fillStyle = '#E6F5FF';
      ctx.fillText('THE WALL', 488, 93);
      ctx.restore();
    }

    // Active Trade Routes & Fondaco Posts
    if (mapMode === 'trade' && !isWesteros) {
      ctx.save();
      for (const route of Object.values(state.tradeRoutes || {})) {
        const o = atlas.counties[route.originCountyId]?.capXY;
        const d = atlas.counties[route.destCountyId]?.capXY;
        if (!o || !d) continue;
        ctx.beginPath();
        ctx.moveTo(o[0], o[1]);
        ctx.quadraticCurveTo((o[0] + d[0]) * 0.5, (o[1] + d[1]) * 0.5 - 18, d[0], d[1]);
        ctx.setLineDash([4 * borderScale, 2.5 * borderScale]);
        ctx.strokeStyle = route.disrupted ? 'rgba(229, 115, 104, 0.95)' : 'rgba(255, 241, 168, 0.95)';
        ctx.lineWidth = 2.2 * borderScale;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const post of Object.values(state.tradePosts || {})) {
        const xy = atlas.counties[post.countyId]?.capXY;
        if (!xy) continue;
        const r = 7.5 * invZoom;
        ctx.beginPath();
        ctx.moveTo(xy[0], xy[1] - r);
        ctx.lineTo(xy[0] + r * 0.86, xy[1]);
        ctx.lineTo(xy[0], xy[1] + r);
        ctx.lineTo(xy[0] - r * 0.86, xy[1]);
        ctx.closePath();
        ctx.fillStyle = '#DFBE6F';
        ctx.fill();
        ctx.strokeStyle = '#180E07';
        ctx.lineWidth = 1.2 * invZoom;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Macro Political Labels (hidden when zoomed into county names)
    const showAllCountyLabels =
      z >= 1.95 ||
      (mapMode === 'county' && z >= 1.2) ||
      (isStartPicker && highlightTier === 'county' && z >= 1.25);

    if (!showAllCountyLabels) {
      const macroLabels =
        mapMode === 'empire'
          ? z >= 2.1
            ? atlas.kingdomCentroids
            : atlas.empireCentroids
          : mapMode === 'kingdom'
          ? z >= 1.8
            ? atlas.duchyCentroids
            : atlas.kingdomCentroids
          : mapMode === 'duchy'
          ? atlas.duchyCentroids
          : mapMode === 'realm'
          ? z >= 1.6
            ? atlas.duchyCentroids
            : realmCentroids
          : z >= 1.55
          ? atlas.duchyCentroids
          : atlas.kingdomCentroids;

      const baseFont =
        mapMode === 'empire' && z < 2.1
          ? 10.8
          : mapMode === 'duchy'
          ? 8.8
          : z >= 1.55
          ? 8.0
          : 9.2;

      ctx.save();
      ctx.font = `700 ${(baseFont * invZoom).toFixed(2)}px Cinzel, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(23, 13, 6, 0.92)';
      ctx.lineWidth = 2.6 * invZoom;
      ctx.fillStyle = '#FFF7E2';
      for (const reg of macroLabels) {
        const displayName =
          mapMode === 'empire' && z < 2.1 && 'id' in reg && eraEmpireNameById[(reg as { id: string }).id]
            ? eraEmpireNameById[(reg as { id: string }).id]
            : reg.name;
        ctx.strokeText(displayName, reg.x, reg.y + 3 * invZoom);
        ctx.fillText(displayName, reg.x, reg.y + 3 * invZoom);
      }
      ctx.restore();
    }

    // Sea Labels
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(187, 209, 209, 0.68)';
    if (isWesteros) {
      for (const s of WESTEROS_SEA_LABELS) {
        ctx.font = `italic 500 ${(s.size * invZoom).toFixed(2)}px Cinzel, Georgia, serif`;
        ctx.fillText(s.label, s.x, s.y);
      }
    } else {
      ctx.font = `italic 500 ${(9 * invZoom).toFixed(2)}px Cinzel, Georgia, serif`;
      ctx.fillText('MARE NOSTRUM', 330, 394);
      ctx.font = `italic 500 ${(7.5 * invZoom).toFixed(2)}px Cinzel, Georgia, serif`;
      ctx.fillText('PONTUS EUXINUS', 588, 294);
      ctx.fillText('OCEANUS ATLANTICUS', 90, 255);
    }
    ctx.restore();

    // County Seat Markers, Rings, Labels & March Buttons
    const nextMarchRects: MarchHitRect[] = [];
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';

    for (const county of countiesList) {
      const geo = atlas.counties[county.id];
      if (!geo) continue;
      const [cx, cy] = geo.capXY;
      const isSelected = county.id === selectedCountyId;
      const isHovered = county.id === hoveredCountyId;
      const inSelectedDuchy = Boolean(selectedCountyObj && county.duchyId === selectedCountyObj.duchyId);
      const inHoveredDuchy = Boolean(hoveredCountyObj && county.duchyId === hoveredCountyObj.duchyId);
      const isMarchTarget = raisedNeighborSet.has(county.id);
      const holder = state.characters[county.holderId];
      const dyn = holder ? state.dynasties[holder.dynastyId] : null;
      const isMajorSeat =
        county.development >= 24 || county.id === state.characters[topLiegeByCounty[county.id]]?.capitalCountyId;

      if (!isStartPicker && plagueCountySet.has(county.id)) {
        ctx.save();
        ctx.setLineDash([2.5 * invZoom, 2 * invZoom]);
        ctx.strokeStyle = '#FF5E4D';
        ctx.lineWidth = 1.5 * invZoom;
        ctx.beginPath();
        ctx.arc(cx, cy, 8.5 * invZoom, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (!isStartPicker && !state.noFaithSystem && state.greatHolyWar?.targetCountyId === county.id) {
        ctx.strokeStyle = '#DFBE6F';
        ctx.lineWidth = 1.7 * invZoom;
        ctx.beginPath();
        ctx.arc(cx, cy, 10.5 * invZoom, 0, Math.PI * 2);
        ctx.stroke();
      }

      const dotR = (isSelected ? 4.4 : inSelectedDuchy || isMajorSeat ? 3.2 : 2.3) * invZoom;
      ctx.beginPath();
      ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? '#FFE38A' : dyn?.color || '#C9442E';
      ctx.fill();
      ctx.strokeStyle = '#160C05';
      ctx.lineWidth = (isSelected ? 1.6 : 1.1) * invZoom;
      ctx.stroke();

      const showLabel =
        showAllCountyLabels ||
        isSelected ||
        isHovered ||
        inSelectedDuchy ||
        inHoveredDuchy ||
        isMarchTarget ||
        (isMajorSeat && z >= 1.35);

      if (showLabel) {
        const shortName = county.name.split(' (')[0];
        ctx.font = `700 ${((isSelected || isHovered ? 7.2 : 6.0) * invZoom).toFixed(2)}px Cinzel, Georgia, serif`;
        ctx.strokeStyle = '#180E07';
        ctx.lineWidth = 2.4 * invZoom;
        ctx.strokeText(shortName, cx, cy - 6 * invZoom);
        ctx.fillStyle = '#FFF8E6';
        ctx.fillText(shortName, cx, cy - 6 * invZoom);

        if (z >= 3.2 && holder) {
          ctx.font = `600 ${(5.4 * invZoom).toFixed(2)}px Lora, Georgia, serif`;
          ctx.strokeStyle = '#160C05';
          ctx.lineWidth = 1.8 * invZoom;
          const sub = `${holder.titlePrefix} ${holder.firstName} · ${county.culture}`;
          ctx.strokeText(sub, cx, cy + 10.5 * invZoom);
          ctx.fillStyle = '#F4DB96';
          ctx.fillText(sub, cx, cy + 10.5 * invZoom);
        }
      }

      if (isMarchTarget && onOrderArmyMove) {
        const bx = cx - 20 * invZoom;
        const by = cy + 6 * invZoom;
        const bw = 40 * invZoom;
        const bh = 13 * invZoom;
        drawRoundedRectPath(ctx, bx, by, bw, bh, 3 * invZoom);
        ctx.fillStyle = '#1A110B';
        ctx.fill();
        ctx.strokeStyle = '#DFBE6F';
        ctx.lineWidth = 0.9 * invZoom;
        ctx.stroke();
        ctx.font = `700 ${(7 * invZoom).toFixed(2)}px Cinzel, Georgia, serif`;
        ctx.fillStyle = '#FBF4E2';
        ctx.fillText('March', cx, by + 9 * invZoom);
        nextMarchRects.push({
          countyId: county.id,
          minX: bx - 4 * invZoom,
          minY: by - 4 * invZoom,
          maxX: bx + bw + 4 * invZoom,
          maxY: by + bh + 4 * invZoom,
        });
      }
    }
    ctx.restore();
    marchHitRectsRef.current = nextMarchRects;

    // Raised Armies & Siege Progress Bars
    if (!isStartPicker) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const army of Object.values(state.armies)) {
        if (!army.isRaised) continue;
        const currProj = atlas.counties[army.countyId];
        if (!currProj) continue;
        const tgtProj = army.targetCountyId ? atlas.counties[army.targetCountyId] : null;
        const x = tgtProj
          ? currProj.capXY[0] + ((tgtProj.capXY[0] - currProj.capXY[0]) * army.marchProgress) / 100
          : currProj.capXY[0];
        const y = tgtProj
          ? currProj.capXY[1] + ((tgtProj.capXY[1] - currProj.capXY[1]) * army.marchProgress) / 100
          : currProj.capXY[1] + 10;
        const isPlayer = army.ownerId === state.playerId;
        const totalMen = army.levies + army.menAtArms.reduce((s, r) => s + r.size, 0);

        // Flag pole
        ctx.strokeStyle = '#180D07';
        ctx.lineWidth = 1.8 * invZoom;
        ctx.beginPath();
        ctx.moveTo(x - 15 * invZoom, y + 6 * invZoom);
        ctx.lineTo(x - 15 * invZoom, y - 13 * invZoom);
        ctx.stroke();

        // Pennant
        ctx.beginPath();
        ctx.moveTo(x - 15 * invZoom, y - 13 * invZoom);
        ctx.lineTo(x + 2 * invZoom, y - 9 * invZoom);
        ctx.lineTo(x - 15 * invZoom, y - 5 * invZoom);
        ctx.closePath();
        ctx.fillStyle = isPlayer ? '#B8332A' : '#3A2E25';
        ctx.fill();
        ctx.strokeStyle = '#DFBE6F';
        ctx.lineWidth = 0.8 * invZoom;
        ctx.stroke();

        // Troop pill
        drawRoundedRectPath(ctx, x - 12 * invZoom, y - 3 * invZoom, 34 * invZoom, 13 * invZoom, 3 * invZoom);
        ctx.fillStyle = isPlayer ? '#8E2920' : '#2C221A';
        ctx.fill();
        ctx.strokeStyle = '#DFBE6F';
        ctx.lineWidth = 1 * invZoom;
        ctx.stroke();

        ctx.font = `700 ${(7.5 * invZoom).toFixed(2)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#FBF4E2';
        ctx.fillText(String(totalMen), x + 5 * invZoom, y + 3.8 * invZoom);

        if (army.siegingCountyId) {
          drawRoundedRectPath(ctx, x - 12 * invZoom, y + 12 * invZoom, 34 * invZoom, 4 * invZoom, 1.5 * invZoom);
          ctx.fillStyle = '#1A110B';
          ctx.fill();
          const barW = Math.max(2, (army.siegeProgress / 100) * 33) * invZoom;
          drawRoundedRectPath(ctx, x - 11.5 * invZoom, y + 12.5 * invZoom, barW, 3 * invZoom, 1 * invZoom);
          ctx.fillStyle = '#DFBE6F';
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Illuminated Portolan Compass Rose at (56, 548)
    ctx.save();
    ctx.translate(56, 548);
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 26, 17, 0.6)';
    ctx.fill();
    ctx.strokeStyle = '#DFBE6F';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.strokeStyle = '#8D6838';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();

    const drawSpike = (pts: [number, number][], fill: string) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#140C07';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    };
    drawSpike([[0, -24], [4, -4], [0, -8], [-4, -4]], '#C9442E');
    drawSpike([[0, 24], [4, 4], [0, 8], [-4, 4]], '#DECBA9');
    drawSpike([[24, 0], [4, 4], [8, 0], [4, -4]], '#DECBA9');
    drawSpike([[-24, 0], [-4, 4], [-8, 0], [-4, -4]], '#DECBA9');

    ctx.font = '700 7.5px Cinzel, Georgia, serif';
    ctx.fillStyle = '#FFF2D6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('N', 0, -27);
    ctx.restore();
  }, [
    renderBaseWorld,
    hoveredCountyObj,
    selectedCountyObj,
    countyPath2Ds,
    landPath2D,
    isWesteros,
    mapMode,
    state.tradeRoutes,
    state.tradePosts,
    state.armies,
    state.playerId,
    state.characters,
    state.dynasties,
    state.noFaithSystem,
    state.greatHolyWar,
    atlas,
    realmCentroids,
    isStartPicker,
    highlightTier,
    countiesList,
    selectedCountyId,
    hoveredCountyId,
    raisedNeighborSet,
    topLiegeByCounty,
    plagueCountySet,
    onOrderArmyMove,
  ]);

  drawFrameRef.current = drawFrame;

  const scheduleDraw = useCallback(() => {
    if (rafDrawRef.current !== null) return;
    rafDrawRef.current = window.requestAnimationFrame(() => {
      rafDrawRef.current = null;
      drawFrameRef.current();
    });
  }, []);

  // Redraw when visual map state changes
  useEffect(() => {
    scheduleDraw();
  }, [drawFrame, scheduleDraw]);

  // Trigger crisp redraw once offline fonts finish loading
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return;
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      scheduleDraw();
    });
    return () => {
      alive = false;
    };
  }, [scheduleDraw]);

  useEffect(() => {
    return () => {
      if (commitTimerRef.current !== null) window.clearTimeout(commitTimerRef.current);
      if (rafDrawRef.current !== null) window.cancelAnimationFrame(rafDrawRef.current);
    };
  }, []);

  const applyTransformLive = (
    nextZoom: number,
    nextPanX: number,
    nextPanY: number,
    commitMode: 'immediate' | 'debounced' | 'none' = 'none'
  ) => {
    viewRef.current = { zoom: nextZoom, panX: nextPanX, panY: nextPanY };
    scheduleDraw();

    if (commitMode === 'immediate') {
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
      setZoomUi(nextZoom);
      return;
    }

    if (commitMode === 'debounced') {
      isWheelingRef.current = true;
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
      }
      commitTimerRef.current = window.setTimeout(() => {
        commitTimerRef.current = null;
        isWheelingRef.current = false;
        setZoomUi(viewRef.current.zoom);
        scheduleDraw();
      }, 130);
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = (w: number, h: number) => {
      if (w < 10 || h < 10) return;
      containerSizeRef.current = { width: w, height: h };
      setIsPortrait(h > w * 1.05);
      setContainerMeasured(true);
      scheduleDraw();
    };
    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateSize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [scheduleDraw]);

  // Auto-switch Overview tab on religion/culture mode
  useEffect(() => {
    if (mapMode === 'religion' && !state.noFaithSystem) {
      setOverviewTab('religion');
      setOverviewOpen(true);
      setMenuOpen(false);
      setControlsOpen(false);
    } else if (mapMode === 'culture') {
      setOverviewTab('culture');
      setOverviewOpen(true);
      setMenuOpen(false);
      setControlsOpen(false);
    }
  }, [mapMode, state.noFaithSystem]);

  useEffect(() => {
    if (state.noFaithSystem && overviewTab === 'religion') {
      setOverviewTab('culture');
      setHighlightedTraitKey(null);
    }
  }, [state.noFaithSystem, overviewTab]);

  const getMinZoom = () => {
    const { width, height } = containerSizeRef.current;
    return height > width * 1.05 ? 0.92 : 0.96;
  };

  const clampPan = (px: number, py: number, z: number) => {
    const { width, height } = containerSizeRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const visW = width / coverScale;
    const visH = height / coverScale;
    const maxPanX = Math.max(0, (WORLD_W * z - visW) * 0.5 + 90);
    const maxPanY = Math.max(0, (WORLD_H * z - visH) * 0.5 + 70);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, px)),
      y: Math.max(-maxPanY, Math.min(maxPanY, py)),
    };
  };

  const zoomAtOffset = (nextZoomRaw: number, ox: number, oy: number, commitMode: 'immediate' | 'debounced' = 'immediate') => {
    const { zoom: prevZ, panX: prevPanX, panY: prevPanY } = viewRef.current;
    const { width, height } = containerSizeRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const minZ = getMinZoom();
    const nextZ = Math.max(minZ, Math.min(8.0, Number(nextZoomRaw.toFixed(3))));
    const svgRelX = (ox / coverScale - prevPanX) / prevZ;
    const svgRelY = (oy / coverScale - prevPanY) / prevZ;
    const clamped = clampPan(
      ox / coverScale - svgRelX * nextZ,
      oy / coverScale - svgRelY * nextZ,
      nextZ
    );
    applyTransformLive(nextZ, clamped.x, clamped.y, commitMode);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      const ox = e.clientX - rect.left - rect.width * 0.5;
      const oy = e.clientY - rect.top - rect.height * 0.5;
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      zoomAtOffset(viewRef.current.zoom * factor, ox, oy, 'debounced');
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const focusOnCoords = (xy: [number, number], targetZoom = 3.2) => {
    const z = Math.max(getMinZoom(), Math.min(8.0, targetZoom));
    const clamped = clampPan((WORLD_CX - xy[0]) * z, (WORLD_CY - xy[1]) * z, z);
    applyTransformLive(z, clamped.x, clamped.y, 'immediate');
  };

  const focusOnLonLat = (lonLat: [number, number], targetZoom: number) => {
    const pt = projection(lonLat) as [number, number] | null;
    if (pt) focusOnCoords(pt, targetZoom);
  };

  const zoomToFocusTerritory = () => {
    if (!focusBounds) {
      const cap = state.characters[state.playerId]?.capitalCountyId;
      if (cap && atlas.counties[cap]) focusOnCoords(atlas.counties[cap].capXY, 2.2);
      return;
    }
    const { width, height } = containerSizeRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const visW = width / coverScale;
    const visH = height / coverScale;
    const fitZ = Math.min(visW / focusBounds.w, visH / focusBounds.h);
    const targetZ = Math.max(1.25, Math.min(3.8, Number(fitZ.toFixed(2))));
    focusOnCoords([focusBounds.cx, focusBounds.cy], targetZ);
  };

  const prevEraRef = useRef(state.eraId);
  useEffect(() => {
    if (prevEraRef.current !== state.eraId) {
      prevEraRef.current = state.eraId;
      didInitFrameRef.current = false;
    }
  }, [state.eraId]);

  useEffect(() => {
    if (!containerMeasured || didInitFrameRef.current) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    didInitFrameRef.current = true;
    const portraitNow = rect.height > rect.width * 1.05;
    if (isWesteros) {
      const z = portraitNow ? 1.02 : 1.06;
      const clamped = clampPan((WORLD_CX - 495) * z, (WORLD_CY - 315) * z, z);
      applyTransformLive(z, clamped.x, clamped.y, 'immediate');
      return;
    }
    if (!portraitNow) {
      applyTransformLive(1.06, 0, 0, 'immediate');
      return;
    }
    if (isStartPicker) {
      const euPt = projection([11, 46.5]) as [number, number] | null;
      if (euPt) {
        const z = 1.05;
        const clamped = clampPan((WORLD_CX - euPt[0]) * z, (WORLD_CY - euPt[1]) * z, z);
        applyTransformLive(z, clamped.x, clamped.y, 'immediate');
      } else {
        applyTransformLive(1.0, 0, 0, 'immediate');
      }
      return;
    }
    zoomToFocusTerritory();
  }, [containerMeasured, isPortrait, isStartPicker, isWesteros, state.eraId]);

  const applyPresetZoom = (preset: number) => {
    setSelectedPresetZoom(preset);
    if (preset <= 1.08) {
      if (isWesteros) {
        const z = isPortrait ? Math.max(getMinZoom(), 1.02) : 1.06;
        const clamped = clampPan((WORLD_CX - 495) * z, (WORLD_CY - 315) * z, z);
        applyTransformLive(z, clamped.x, clamped.y, 'immediate');
        return;
      }
      if (isPortrait) {
        const euPt = projection([11, 46.5]) as [number, number] | null;
        if (euPt) {
          const z = Math.max(getMinZoom(), 1.0);
          const clamped = clampPan((WORLD_CX - euPt[0]) * z, (WORLD_CY - euPt[1]) * z, z);
          applyTransformLive(z, clamped.x, clamped.y, 'immediate');
          return;
        }
      }
      applyTransformLive(1.06, 0, 0, 'immediate');
      return;
    }
    const anchorCounty =
      (selectedCountyId && atlas.counties[selectedCountyId]?.capXY) ||
      (state.characters[state.playerId]?.capitalCountyId &&
        atlas.counties[state.characters[state.playerId].capitalCountyId!]?.capXY) ||
      (focusBounds ? ([focusBounds.cx, focusBounds.cy] as [number, number]) : null) ||
      ([WORLD_CX, WORLD_CY] as [number, number]);
    focusOnCoords(anchorCounty, preset);
  };

  // Convert screen pointer coords to world coordinates (0..1000 x 0..620)
  const screenToWorld = (clientX: number, clientY: number): [number, number] | null => {
    const el = containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const ox = clientX - rect.left;
    const oy = clientY - rect.top;
    const { width, height } = containerSizeRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const { zoom: z, panX, panY } = viewRef.current;
    const wx = (ox - width * 0.5 - panX * coverScale) / (coverScale * z) + WORLD_CX;
    const wy = (oy - height * 0.5 - panY * coverScale) / (coverScale * z) + WORLD_CY;
    return [wx, wy];
  };

  // Fast pixel-accurate hit testing in world coordinates
  const hitTestWorld = (wx: number, wy: number): { kind: 'march' | 'county'; countyId: string } | null => {
    // 1. Check clickable March badges first
    for (const r of marchHitRectsRef.current) {
      if (wx >= r.minX && wx <= r.maxX && wy >= r.minY && wy <= r.maxY) {
        return { kind: 'march', countyId: r.countyId };
      }
    }

    // 2. Generous thumb-friendly seat dot hit radius
    const invZoom = 1 / Math.pow(Math.max(0.8, viewRef.current.zoom), 0.72);
    const dotHitSq = Math.pow(9 * invZoom, 2);
    let bestDotId: string | null = null;
    let bestDotDist = dotHitSq;
    for (const c of countiesList) {
      const geo = atlas.counties[c.id];
      if (!geo) continue;
      const dx = wx - geo.capXY[0];
      const dy = wy - geo.capXY[1];
      const d2 = dx * dx + dy * dy;
      if (d2 <= bestDotDist) {
        bestDotDist = d2;
        bestDotId = c.id;
      }
    }
    if (bestDotId) return { kind: 'county', countyId: bestDotId };

    // 3. Exact Path2D polygon check clipped to coastline (skip ocean clicks!)
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (landPath2D && !ctx.isPointInPath(landPath2D, wx, wy)) {
      ctx.restore();
      return null;
    }

    let hitId: string | null = null;
    for (const c of countiesList) {
      const bb = countyBBoxes[c.id];
      if (!bb || wx < bb.minX || wx > bb.maxX || wy < bb.minY || wy > bb.maxY) continue;
      const p2d = countyPath2Ds[c.id];
      if (p2d && ctx.isPointInPath(p2d, wx, wy)) {
        hitId = c.id;
        break;
      }
    }
    ctx.restore();
    return hitId ? { kind: 'county', countyId: hitId } : null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    didDragRef.current = false;
    isDraggingRef.current = true;

    const { width, height } = containerSizeRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const rect = containerRef.current?.getBoundingClientRect();

    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 1) {
      dragOriginRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        origPanX: viewRef.current.panX,
        origPanY: viewRef.current.panY,
        pinchDist: 0,
        origZoom: viewRef.current.zoom,
        anchorWorldX: WORLD_CX,
        anchorWorldY: WORLD_CY,
      };
    } else if (pts.length === 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;
      const ox = rect ? midX - rect.left - rect.width * 0.5 : 0;
      const oy = rect ? midY - rect.top - rect.height * 0.5 : 0;
      const { zoom: z, panX, panY } = viewRef.current;
      dragOriginRef.current = {
        clientX: midX,
        clientY: midY,
        origPanX: panX,
        origPanY: panY,
        pinchDist: dist,
        origZoom: z,
        anchorWorldX: (ox / coverScale - panX) / z + WORLD_CX,
        anchorWorldY: (oy / coverScale - panY) / z + WORLD_CY,
      };
      if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing';
      didDragRef.current = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Desktop hover update when not dragging
    if (!pointersRef.current.has(e.pointerId)) {
      if (e.pointerType !== 'touch' && !isDraggingRef.current) {
        const w = screenToWorld(e.clientX, e.clientY);
        if (w) {
          const hit = hitTestWorld(w[0], w[1]);
          const nextHover = hit ? hit.countyId : null;
          setHoveredCountyId((prev) => (prev === nextHover ? prev : nextHover));
        }
      }
      return;
    }
    if (!dragOriginRef.current) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const { width, height } = containerSizeRef.current;
    const coverScale = Math.max(width / WORLD_W, height / WORLD_H) || 1;
    const cssToSvg = 1 / coverScale;

    const pts = Array.from(pointersRef.current.values());
    if (pts.length >= 2 && dragOriginRef.current.pinchDist > 0) {
      if (!didDragRef.current) {
        didDragRef.current = true;
        if (canvasRef.current) canvasRef.current.style.cursor = 'grabbing';
      }
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;
      const nextZ = Number(
        Math.max(getMinZoom(), Math.min(8.0, dragOriginRef.current.origZoom * (dist / dragOriginRef.current.pinchDist))).toFixed(3)
      );
      const rect = containerRef.current?.getBoundingClientRect();
      const ox = rect ? midX - rect.left - rect.width * 0.5 : 0;
      const oy = rect ? midY - rect.top - rect.height * 0.5 : 0;
      const clamped = clampPan(
        ox / coverScale - nextZ * (dragOriginRef.current.anchorWorldX - WORLD_CX),
        oy / coverScale - nextZ * (dragOriginRef.current.anchorWorldY - WORLD_CY),
        nextZ
      );
      applyTransformLive(nextZ, clamped.x, clamped.y, 'none');
      return;
    }

    const dxPx = e.clientX - dragOriginRef.current.clientX;
    const dyPx = e.clientY - dragOriginRef.current.clientY;
    if (!didDragRef.current && Math.hypot(dxPx, dyPx) > 5) {
      didDragRef.current = true;
      if (canvasRef.current) {
        canvasRef.current.style.cursor = 'grabbing';
        try {
          canvasRef.current.setPointerCapture(e.pointerId);
          capturedPointerIdRef.current = e.pointerId;
        } catch {
          // Ignore synthetic pointer capture failure
        }
      }
    }
    if (didDragRef.current) {
      const clamped = clampPan(
        dragOriginRef.current.origPanX + dxPx * cssToSvg,
        dragOriginRef.current.origPanY + dyPx * cssToSvg,
        viewRef.current.zoom
      );
      applyTransformLive(viewRef.current.zoom, clamped.x, clamped.y, 'none');
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasTracked = pointersRef.current.has(e.pointerId);
    pointersRef.current.delete(e.pointerId);
    if (capturedPointerIdRef.current === e.pointerId && canvasRef.current) {
      try {
        canvasRef.current.releasePointerCapture(e.pointerId);
      } catch {
        // Already released
      }
      capturedPointerIdRef.current = null;
    }

    const remaining = Array.from(pointersRef.current.values());
    if (remaining.length === 1) {
      dragOriginRef.current = {
        clientX: remaining[0].x,
        clientY: remaining[0].y,
        origPanX: viewRef.current.panX,
        origPanY: viewRef.current.panY,
        pinchDist: 0,
        origZoom: viewRef.current.zoom,
        anchorWorldX: WORLD_CX,
        anchorWorldY: WORLD_CY,
      };
      return;
    }

    if (remaining.length === 0) {
      const hadDragged = didDragRef.current;
      dragOriginRef.current = null;
      isDraggingRef.current = false;
      if (canvasRef.current) canvasRef.current.style.cursor = 'grab';
      if (hadDragged) {
        applyTransformLive(viewRef.current.zoom, viewRef.current.panX, viewRef.current.panY, 'immediate');
        didDragRef.current = false;
      } else if (wasTracked && e.type === 'pointerup') {
        didDragRef.current = false;
        const w = screenToWorld(e.clientX, e.clientY);
        if (w) {
          const hit = hitTestWorld(w[0], w[1]);
          if (hit) {
            if (hit.kind === 'march' && onOrderArmyMove) {
              onOrderArmyMove(hit.countyId);
            } else {
              const now = performance.now();
              const isDouble =
                lastTapRef.current.countyId === hit.countyId && now - lastTapRef.current.time < 320;
              lastTapRef.current = { time: now, countyId: hit.countyId };
              onSelectCounty(hit.countyId);
              if (isDouble && atlas.counties[hit.countyId]) {
                focusOnCoords(atlas.counties[hit.countyId].capXY, 3.8);
              }
            }
          }
        }
      } else {
        didDragRef.current = false;
      }
    }
  };

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return countiesList
      .filter((c) => {
        const holder = state.characters[c.holderId];
        return (
          c.name.toLowerCase().includes(q) ||
          c.duchyName.toLowerCase().includes(q) ||
          c.deJureKingdom.toLowerCase().includes(q) ||
          c.deJureEmpireName.toLowerCase().includes(q) ||
          c.faith.toLowerCase().includes(q) ||
          c.culture.toLowerCase().includes(q) ||
          (holder && holder.firstName.toLowerCase().includes(q))
        );
      })
      .slice(0, 8);
  }, [searchQuery, countiesList, state.characters]);

  const modeList: MapMode[] = state.noFaithSystem
    ? ['realm', 'empire', 'kingdom', 'duchy', 'county', 'trade', 'culture', 'development', 'control']
    : ['realm', 'empire', 'kingdom', 'duchy', 'county', 'trade', 'religion', 'culture', 'development', 'control'];

  return (
    <div
      ref={containerRef}
      style={{ touchAction: 'none', overscrollBehavior: 'contain' }}
      className="relative w-full h-full min-h-[340px] rounded-2xl overflow-hidden border-2 border-[#7A5328] bg-[radial-gradient(circle_at_44%_46%,#6B8B8F_0%,#4F6D72_55%,#354C52_100%)] shadow-2xl select-none"
    >
      {/* Top-Left Collapsible Map Menu Toggle */}
      <div className="absolute top-2 left-2 z-20 flex flex-col gap-1.5 max-w-[calc(100%-16px)]">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => {
              setMenuOpen((v) => {
                const next = !v;
                if (next) {
                  setControlsOpen(false);
                  setOverviewOpen(false);
                }
                return next;
              });
            }}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-lg transition-colors ${
              menuOpen
                ? 'bg-[#D6A844] border-[#F4DB96] text-[#18100A]'
                : 'bg-[#1A110B]/92 border-[#8D6838] text-[#FBF4E2] hover:bg-[#2B1D13]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="capitalize">{mapMode}</span>
            {menuOpen ? <ChevronUp className="w-3.5 h-3.5 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0" />}
          </button>

          {highlightedTraitKey && !menuOpen && !controlsOpen && !overviewOpen && (
            <button
              onClick={() => setHighlightedTraitKey(null)}
              className="px-2 py-1.5 rounded-lg border border-[#DFBE6F] bg-[#1A110B]/90 text-[11px] font-semibold text-[#DFBE6F] flex items-center gap-1 cursor-pointer shadow max-w-[180px]"
            >
              <span className="wrap-cell leading-tight">{highlightedTraitKey.value}</span>
              <X className="w-3 h-3 shrink-0" />
            </button>
          )}
        </div>

        {menuOpen && (
          <div className="w-[min(18rem,calc(100vw-2.25rem))] max-h-[calc(100%-3rem)] overflow-y-auto rounded-xl bg-[#1A110B]/96 border border-[#C89B3C] shadow-2xl p-2.5 space-y-2.5 text-[#FBF4E2]">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">Map Mode</div>
              <div className="grid grid-cols-2 gap-1">
                {modeList.map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      setHighlightedTraitKey(null);
                      onChangeMapMode(mode);
                      setMenuOpen(false);
                    }}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md capitalize transition-colors cursor-pointer ${
                      mapMode === mode
                        ? 'bg-[#D6A844] text-[#18100A] font-bold'
                        : 'bg-[#25180F] text-[#EFE1C6] hover:bg-[#352317] border border-[#3D291A]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="flex items-center bg-[#25180F] border border-[#6E4F2C] rounded-lg px-2 py-1 text-xs text-[#FBF4E2]">
                <Search className="w-3.5 h-3.5 text-[#DFBE6F] shrink-0 mr-1.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={state.noFaithSystem ? 'Find castle, house, culture...' : 'Find county, duchy, faith...'}
                  className="bg-transparent w-full text-xs text-[#FBF4E2] placeholder-[#A89271] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[#CBB794] hover:text-[#FBF4E2] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {searchMatches.length > 0 && (
                <div className="absolute left-0 top-full mt-1 w-full max-h-48 overflow-y-auto rounded-lg bg-[#1C120B] border border-[#DFBE6F] shadow-2xl z-30">
                  {searchMatches.map((m) => {
                    const g = atlas.counties[m.id];
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          onSelectCounty(m.id);
                          if (g) focusOnCoords(g.capXY, 3.6);
                          setSearchQuery('');
                          setMenuOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[#352317] border-b border-[#3D291A] last:border-b-0 cursor-pointer"
                      >
                        <div className="font-bold text-[#FBF4E2]">{m.name}</div>
                        <div className="text-[10px] text-[#DFBE6F]">
                          {m.duchyName} · {m.culture}{state.noFaithSystem ? '' : ` · ${m.faith}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#DFBE6F]">Jump to Region</div>
              <div className="flex flex-wrap gap-1">
                {regionPresets.map((reg) => (
                  <button
                    key={reg.id}
                    onClick={() => {
                      focusOnLonLat(reg.centerLonLat, reg.zoom);
                      setMenuOpen(false);
                    }}
                    className="px-2 py-0.5 text-[10px] font-medium bg-[#25180F] text-[#EFE1C6] border border-[#3D291A] hover:text-[#18100A] hover:bg-[#DFBE6F] rounded transition-colors cursor-pointer"
                  >
                    {reg.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setOverviewOpen(true);
                setMenuOpen(false);
                setControlsOpen(false);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#8D6838] bg-[#25180F] hover:bg-[#352317] text-[11px] font-semibold text-[#DFBE6F] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span className="wrap-cell">
                {state.noFaithSystem ? 'Cultures & Map Key' : 'Religions, Cultures & Map Key'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Top-Right Compact Focus, Preset Zoom & Zoom Toggle */}
      <div className="absolute top-2 right-2 z-20 flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              const next = !focusMode;
              setFocusMode(next);
              setMenuOpen(false);
              setControlsOpen(false);
              if (next) zoomToFocusTerritory();
              else applyPresetZoom(1.0);
            }}
            className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 shadow-lg cursor-pointer transition-colors ${
              focusMode
                ? 'bg-[#D6A844] border-[#F4DB96] text-[#18100A]'
                : 'bg-[#1A110B]/92 border-[#8D6838] text-[#FBF4E2] hover:bg-[#2B1D13]'
            }`}
            title="Focus on your territory and neighbors"
            aria-label="Toggle Territory Focus Mode"
          >
            <Focus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Focus</span>
          </button>

          <button
            onClick={() => {
              setMenuOpen(false);
              setControlsOpen(false);
              applyPresetZoom(selectedPresetZoom);
            }}
            className="hidden min-[380px]:flex px-2 py-1.5 rounded-lg border border-[#8D6838] bg-[#1A110B]/92 hover:bg-[#2B1D13] text-[#DFBE6F] text-[11px] font-mono-num font-semibold items-center gap-1 shadow-lg cursor-pointer"
            title="Jump to selected preset zoom level"
            aria-label="Apply Selected Preset Zoom"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{Math.round(selectedPresetZoom * 100)}%</span>
          </button>

          <button
            onClick={() => {
              setControlsOpen((v) => {
                const next = !v;
                if (next) {
                  setMenuOpen(false);
                  setOverviewOpen(false);
                }
                return next;
              });
            }}
            className={`px-2 py-1.5 rounded-lg border text-[11px] font-mono-num font-semibold flex items-center gap-1 shadow-lg cursor-pointer ${
              controlsOpen
                ? 'bg-[#D6A844] border-[#F4DB96] text-[#18100A]'
                : 'bg-[#1A110B]/92 border-[#8D6838] text-[#DFBE6F] hover:bg-[#2B1D13]'
            }`}
            aria-label="Zoom & View Controls"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{Math.round(zoomUi * 100)}%</span>
          </button>
        </div>

        {controlsOpen && (
          <div className="flex flex-col items-stretch gap-1.5 bg-[#1A110B]/95 p-2 rounded-xl border border-[#8D6838] shadow-xl w-[min(11rem,calc(100vw-2rem))]">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#DFBE6F] px-0.5">
              1-Tap Preset Zoom
            </div>
            <div className="grid grid-cols-2 gap-1">
              {[
                { label: 'Atlas', z: isPortrait ? 1.0 : 1.06 },
                { label: 'Region', z: 1.55 },
                { label: 'Realm', z: 2.15 },
                { label: 'Close', z: 3.3 },
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => {
                    applyPresetZoom(p.z);
                    setControlsOpen(false);
                  }}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold cursor-pointer border transition-colors ${
                    Math.abs(selectedPresetZoom - p.z) < 0.15
                      ? 'bg-[#D6A844] border-[#F4DB96] text-[#18100A]'
                      : 'bg-[#25180F] border-[#4B3420] text-[#EFE1C6] hover:bg-[#352317]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#4B3420]">
              <button
                onClick={() => zoomAtOffset(viewRef.current.zoom * 1.4, 0, 0, 'immediate')}
                className="flex-1 h-8 flex items-center justify-center rounded-lg text-[#EFE1C6] hover:bg-[#352317] cursor-pointer"
                aria-label="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => zoomAtOffset(viewRef.current.zoom / 1.4, 0, 0, 'immediate')}
                className="flex-1 h-8 flex items-center justify-center rounded-lg text-[#EFE1C6] hover:bg-[#352317] cursor-pointer"
                aria-label="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  zoomToFocusTerritory();
                  setFocusMode(true);
                  setControlsOpen(false);
                }}
                className="flex-1 h-8 flex items-center justify-center rounded-lg text-[#DFBE6F] hover:bg-[#352317] cursor-pointer"
                aria-label="Focus My Territory"
                title="Focus My Territory"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setFocusMode(false);
                  applyPresetZoom(1.0);
                  setControlsOpen(false);
                }}
                className="flex-1 h-8 flex items-center justify-center rounded-lg text-[#EFE1C6] hover:bg-[#352317] cursor-pointer"
                aria-label="Reset Map View"
                title="Reset Map View"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cultural & Religious Overview Drawer */}
      {overviewOpen && (
        <div className="absolute right-2 left-2 sm:left-auto bottom-11 z-30 sm:w-80 max-h-[min(320px,calc(100%-5.5rem))] flex flex-col rounded-xl bg-[#1A110B]/96 border border-[#C89B3C] shadow-2xl overflow-hidden text-[#FBF4E2]">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#4B3420] bg-[#241810]">
            <div className="flex items-center gap-1">
              {!state.noFaithSystem && (
                <button
                  onClick={() => {
                    setOverviewTab('religion');
                    if (mapMode !== 'religion') onChangeMapMode('religion');
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                    overviewTab === 'religion' ? 'bg-[#D6A844] text-[#18100A]' : 'text-[#DECBA9] hover:bg-[#352317]'
                  }`}
                >
                  Religions ({religionBreakdown.length})
                </button>
              )}
              <button
                onClick={() => {
                  setOverviewTab('culture');
                  if (mapMode !== 'culture') onChangeMapMode('culture');
                }}
                className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                  overviewTab === 'culture' ? 'bg-[#D6A844] text-[#18100A]' : 'text-[#DECBA9] hover:bg-[#352317]'
                }`}
              >
                Cultures ({cultureBreakdown.length})
              </button>
              <button
                onClick={() => setOverviewTab('legend')}
                className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                  overviewTab === 'legend' ? 'bg-[#D6A844] text-[#18100A]' : 'text-[#DECBA9] hover:bg-[#352317]'
                }`}
              >
                Map Key
              </button>
            </div>
            <button
              onClick={() => {
                setOverviewOpen(false);
                setHighlightedTraitKey(null);
              }}
              className="text-[#CBB794] hover:text-[#FBF4E2] p-1 cursor-pointer"
              aria-label="Close Overview"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-y-auto p-2.5 space-y-1.5 text-xs">
            {highlightedTraitKey && (
              <button
                onClick={() => setHighlightedTraitKey(null)}
                className="w-full px-2.5 py-1.5 rounded bg-[#352317] border border-[#DFBE6F] text-[11px] text-[#DFBE6F] font-semibold flex items-center justify-between cursor-pointer"
              >
                <span>Filtering: {highlightedTraitKey.value}</span>
                <span>Clear</span>
              </button>
            )}

            {overviewTab === 'religion' &&
              religionBreakdown.map((item) => {
                const pct = Math.round((item.count / totalCounties) * 100);
                const isActive =
                  highlightedTraitKey?.kind === 'religion' && highlightedTraitKey.value === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      if (mapMode !== 'religion') onChangeMapMode('religion');
                      setHighlightedTraitKey((prev) =>
                        prev?.kind === 'religion' && prev.value === item.name
                          ? null
                          : { kind: 'religion', value: item.name }
                      );
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                      isActive
                        ? 'bg-[#352317] border-[#DFBE6F]'
                        : 'bg-[#23170F] border-[#3D291A] hover:border-[#8D6838]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0 border border-[#FBF4E2]/40"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-semibold text-[#FBF4E2] wrap-cell leading-snug">{item.name}</span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#DFBE6F] shrink-0">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1 bg-[#140D08] rounded overflow-hidden">
                      <div
                        className="h-full"
                        style={{ width: `${Math.max(4, pct)}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </button>
                );
              })}

            {overviewTab === 'culture' &&
              cultureBreakdown.map((item) => {
                const pct = Math.round((item.count / totalCounties) * 100);
                const isActive =
                  highlightedTraitKey?.kind === 'culture' && highlightedTraitKey.value === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      if (mapMode !== 'culture') onChangeMapMode('culture');
                      setHighlightedTraitKey((prev) =>
                        prev?.kind === 'culture' && prev.value === item.name
                          ? null
                          : { kind: 'culture', value: item.name }
                      );
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                      isActive
                        ? 'bg-[#352317] border-[#DFBE6F]'
                        : 'bg-[#23170F] border-[#3D291A] hover:border-[#8D6838]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex items-start gap-2 min-w-0">
                        <span
                          className="w-3 h-3 mt-0.5 rounded-sm shrink-0 border border-[#FBF4E2]/40"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-semibold text-[#FBF4E2] wrap-cell leading-snug">{item.name}</span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#DFBE6F] shrink-0">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1 bg-[#140D08] rounded overflow-hidden">
                      <div
                        className="h-full"
                        style={{ width: `${Math.max(4, pct)}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </button>
                );
              })}

            {overviewTab === 'legend' && (
              <div className="space-y-2 text-[11px] text-[#DECBA9] p-1 wrap-cell leading-snug">
                <div className="font-semibold text-[#DFBE6F] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" /> Active Mode: <span className="capitalize">{mapMode}</span>
                </div>
                <p>
                  {mapMode === 'realm' && 'Displays sovereign top-liege realms and vassal holdings.'}
                  {mapMode === 'empire' && `Displays all ${hierarchyCounts.empires} De Jure Empires with double-gold imperial frontiers.`}
                  {mapMode === 'kingdom' && `Displays all ${hierarchyCounts.kingdoms} De Jure Kingdoms with royal frontiers.`}
                  {mapMode === 'duchy' && `Displays all ${hierarchyCounts.duchies} Duchies with subtle inner county boundaries.`}
                  {mapMode === 'county' && `Displays all ${hierarchyCounts.counties} individual Counties with distinct territorial pigments.`}
                  {mapMode === 'trade' && 'Displays historic Silk Road, Spice, Maritime, Amber, and Saharan trade arteries, commodities & Fondaco posts.'}
                  {mapMode === 'religion' && 'Displays dominant County Faiths across Europe, North Africa, and the Near East.'}
                  {mapMode === 'culture' && 'Displays County Cultures and linguistic heritage.'}
                  {mapMode === 'development' && 'Gold = High Dev (26+), Green = Prosperous (14-25), Slate = Frontier.'}
                  {mapMode === 'control' && 'Green = 90%+ Control, Gold = 75-89%, Crimson = Low Control (<75%).'}
                </p>
                <div className="pt-1.5 border-t border-[#4B3420] space-y-1 text-[10px] text-[#CBB794]">
                  <div>Dashed Charcoal Line: County Border</div>
                  <div>Solid Bold Ink Line: Duchy Border</div>
                  <div>Heavy Obsidian Line: Kingdom / Sovereign Realm</div>
                  <div>Double Gold-Edged Line: De Jure Empire</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* High-Speed GPU-Accelerated HTML5 Canvas Map (60–120 FPS, zero SVG DOM overhead) */}
      <canvas
        ref={canvasRef}
        style={{ touchAction: 'none', cursor: 'grab' }}
        className="absolute inset-0 z-0 w-full h-full block touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={(e) => {
          handlePointerUp(e);
          if (e.pointerType !== 'touch') setHoveredCountyId(null);
        }}
      />

      {/* Live Hover County & Duchy Dossier Tooltip */}
      {hoveredCountyObj && !overviewOpen && !menuOpen && !controlsOpen && (
        <div className="absolute bottom-12 right-2.5 z-20 pointer-events-none bg-[#1A110B]/95 border border-[#DFBE6F] rounded-xl px-3.5 py-2.5 text-[#FBF4E2] shadow-xl max-w-[min(20rem,calc(100%-20px))] space-y-0.5 wrap-cell leading-snug">
          <div className="text-xs font-bold text-[#DFBE6F]">
            County of {hoveredCountyObj.name}
          </div>
          <div className="text-[11px] text-[#EFE1C6]">
            {hoveredCountyObj.duchyName} ({duchyCountMap[hoveredCountyObj.duchyId] || 1} Counties)
          </div>
          <div className="text-[10px] text-[#CBB794]">
            {hoveredCountyObj.deJureKingdom} · {hoveredCountyObj.deJureEmpireName}
          </div>
          <div className="pt-1 border-t border-[#4B3420] text-[10px] text-[#DECBA9] flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num">
            <span>
              {state.characters[hoveredCountyObj.holderId]?.titlePrefix}{' '}
              {state.characters[hoveredCountyObj.holderId]?.firstName}
            </span>
            <span>·</span>
            <span>{hoveredCountyObj.culture}</span>
            {!state.noFaithSystem && (
              <>
                <span>·</span>
                <span>{hoveredCountyObj.faith}</span>
              </>
            )}
            <span>·</span>
            <span>Dev {hoveredCountyObj.development}</span>
          </div>
        </div>
      )}

      {/* Minimal Bottom Status Pill */}
      <div className="absolute bottom-2 left-2 right-2 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
        <div className="bg-[#1A110B]/85 text-[#DFBE6F] px-2.5 py-1 rounded-lg border border-[#8D6838]/70 text-[10px] font-medium shadow wrap-cell leading-snug max-w-full">
          {selectedCountyObj
            ? `${selectedCountyObj.name} · ${selectedCountyObj.duchyName}`
            : `${state.eraId === '1066ad' ? '1066 AD' : state.eraId === 'agot' ? '298 AC · Westeros' : '452 AD'} · Tap a province`}
        </div>
        {!isStartPicker && state.plague && (
          <div className="bg-[#5C1A14]/92 text-[#FBF4E2] px-2 py-1 rounded-lg border border-[#D88274] text-[10px] font-medium wrap-cell leading-snug max-w-full">
            {state.plague.name} ({state.plague.countyIds.length})
          </div>
        )}
        {!isStartPicker && !state.noFaithSystem && state.greatHolyWar && (
          <div className="bg-[#1A110B]/92 text-[#DFBE6F] px-2 py-1 rounded-lg border border-[#DFBE6F] text-[10px] font-semibold wrap-cell leading-snug max-w-full">
            {state.greatHolyWar.name}: {state.counties[state.greatHolyWar.targetCountyId]?.name}
          </div>
        )}
        {!isStartPicker && playerArmy?.isRaised && (
          <div className="bg-[#8E2920]/92 text-[#FBF4E2] px-2 py-1 rounded-lg border border-[#DFBE6F] text-[10px] wrap-cell leading-snug max-w-full">
            {playerArmy.targetCountyId
              ? `Marching → ${state.counties[playerArmy.targetCountyId]?.name} (${Math.round(playerArmy.marchProgress)}%)`
              : playerArmy.siegingCountyId
              ? `Sieging ${state.counties[playerArmy.siegingCountyId]?.name} (${Math.round(playerArmy.siegeProgress)}%)`
              : `Host at ${state.counties[playerArmy.countyId]?.name}`}
          </div>
        )}
      </div>
    </div>
  );
};

export const RealmMap = React.memo(RealmMapInner, (prev, next) => {
  if (
    prev.mapMode !== next.mapMode ||
    prev.selectedCountyId !== next.selectedCountyId ||
    prev.isStartPicker !== next.isStartPicker ||
    prev.highlightTier !== next.highlightTier
  ) {
    return false;
  }
  const ps = prev.state;
  const ns = next.state;
  if (ps === ns) return true;
  return (
    ps.playerId === ns.playerId &&
    ps.counties === ns.counties &&
    ps.characters === ns.characters &&
    ps.dynasties === ns.dynasties &&
    ps.armies === ns.armies &&
    ps.plague === ns.plague &&
    ps.greatHolyWar === ns.greatHolyWar &&
    ps.tradeRoutes === ns.tradeRoutes &&
    ps.tradePosts === ns.tradePosts &&
    ps.eraId === ns.eraId &&
    ps.noFaithSystem === ns.noFaithSystem
  );
});
