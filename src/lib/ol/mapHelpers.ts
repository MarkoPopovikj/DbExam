import { fromLonLat, toLonLat } from "ol/proj"
import TileLayer from "ol/layer/Tile"
import OSM from "ol/source/OSM"
import XYZ from "ol/source/XYZ"
import GeoJSON from "ol/format/GeoJSON"
import Feature from "ol/Feature"
import { Geometry, Polygon, MultiPolygon } from "ol/geom"
import { getArea as getExtentArea, isEmpty as isExtentEmpty } from "ol/extent"
import type { Extent } from "ol/extent"
import { Style, Fill, Stroke, Circle as CircleStyle, Text } from "ol/style"
import type { Coordinate } from "ol/coordinate"
import type { GeoJsonGeometry } from "@/types/GeoJSON"

export const DATA_PROJECTION = "EPSG:4326"
export const VIEW_PROJECTION = "EPSG:3857"

export const MAP_CENTER_LONLAT: [number, number] = [20.8016, 41.1172]
export const MAP_CENTER: Coordinate = fromLonLat(MAP_CENTER_LONLAT)
export const DEFAULT_ZOOM = 15.5
export const MAX_MAP_ZOOM = 18.9

// Minimum OL zoom level at which entity points are fetched and rendered.
// Below this level the viewport bbox covers the entire city, so we skip
// the fetch entirely and show a "zoom in" hint instead.
export const MIN_ENTITY_ZOOM = 15

/**
 * Three-tier progressive loading system.
 *
 * Tiers are spaced 2 zoom levels apart so the user must zoom meaningfully
 * before the next batch of detail appears.
 *
 * │ Tier │ Zoom    │ limit │  Notes                               │
 * │  A   │ 16 – 17 │  300  │  sparse — backend decimation active  │
 * │  B   │ 18 – 19 │  700  │  neighbourhood detail                │
 * │  C   │  20 +   │ 1200  │  street-level, all entities visible  │
 *
 * tierZoom: snapped zoom passed to the backend so the query-cache key stays
 *   stable across fractional zooms within the same tier.
 *
 * Limits are intentionally high because the canvas now uses a desired-state
 * diff (no source.clear() on pan) so large feature counts don't cause blipping.
 * Backend decimation (ST_SnapToGrid) keeps tier A visually sparse regardless.
 */
export interface ZoomTier {
  tierZoom: number
  limit: number
}

export function getZoomTier(zoom: number): ZoomTier {
  if (zoom >= 20) return { tierZoom: 20, limit: 1200 }
  if (zoom >= 18) return { tierZoom: 18, limit: 700  }
  return                 { tierZoom: 16, limit: 300  }
}

// ─── Tile Layers ─────────────────────────────────────────────────────────────

export function createOSMLayer(): TileLayer<OSM> {
  return new TileLayer({ source: new OSM() })
}

export function createSatelliteLayer(): TileLayer<XYZ> {
  return new TileLayer({
    source: new XYZ({
      url: "/api/satellite/{z}/{y}/{x}",
      maxZoom: 19,
      attributions: "Tiles &copy; Esri",
    }),
  })
}

// ─── GeoJSON I/O ─────────────────────────────────────────────────────────────

// Single shared instance — GeoJSON format is stateless so it is safe to reuse.
// Creating `new GeoJSON()` inside the function body was allocating a fresh
// object (and triggering GC) on every single feature read.
const _geoJSONFormat = new GeoJSON()

export function readGeoJSONFeatures(geom: unknown): Feature<Geometry>[] {
  if (!geom) return []
  try {
    const parsed = typeof geom === "string" ? JSON.parse(geom) : geom
    // Backend now returns EPSG:3857 (same as VIEW_PROJECTION), so this is a
    // no-op projection — no coordinate math happens on the client at all.
    return _geoJSONFormat.readFeatures(parsed, {
      dataProjection: VIEW_PROJECTION,
      featureProjection: VIEW_PROJECTION,
    }) as Feature<Geometry>[]
  } catch {
    return []
  }
}

export function readGeoJSONFeature(geom: unknown): Feature<Geometry> | null {
  return readGeoJSONFeatures(geom)[0] ?? null
}

/**
 * Serialize an OL geometry (in VIEW_PROJECTION / EPSG:3857) to a GeoJSON
 * object. Coordinates stay in EPSG:3857 — the backend accepts 3857 natively
 * via ST_SetSRID(ST_GeomFromGeoJSON(geom), 3857) on insert/update.
 */
export function geometryToGeoJSON(geom: Geometry): unknown {
  return JSON.parse(
    new GeoJSON().writeGeometry(geom, {
      featureProjection: VIEW_PROJECTION,
      dataProjection: VIEW_PROJECTION,
    }),
  )
}

// ─── Coordinate helpers ───────────────────────────────────────────────────────

export function lonLatToCoord(lon: number, lat: number): Coordinate {
  return fromLonLat([lon, lat])
}

export function coordToLonLat(coord: Coordinate): [number, number] {
  const [lon, lat] = toLonLat(coord)
  return [lon, lat]
}

/**
 * Convert a raw backend-data coordinate pair (WGS84 `[lon, lat]`) to a view
 * coordinate. Kept as a named helper so callers reading point coordinates out
 * of GeoJSON stay readable.
 */
export function dataCoordToView(lon: number, lat: number): Coordinate {
  return fromLonLat([lon, lat])
}

/** Convert a view coordinate back to raw backend-data `[lon, lat]` (WGS84). */
export function viewCoordToData(coord: Coordinate): [number, number] {
  const [lon, lat] = toLonLat(coord)
  return [lon, lat]
}

/** Returns true if the extent has a valid non-empty area. */
export function isValidExtent(extent: Extent | undefined | null): boolean {
  if (!extent || extent.length < 4) return false
  if (isExtentEmpty(extent)) return false
  // Protect against degenerate (single-point / zero-area) extents
  return Number.isFinite(getExtentArea(extent)) && getExtentArea(extent) > 0
}

// ─── Color ───────────────────────────────────────────────────────────────────

export function hexToRgba(hex: string, alpha: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return `rgba(76, 136, 68, ${alpha})`
  return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`
}

// ─── Styles ───────────────────────────────────────────────────────────────────

export function createZoneStyle(
  color: string,
  options: {
    isSelected?: boolean
    isDashed?: boolean
    fillOpacity?: number
    strokeWidth?: number
  } = {},
): Style {
  const { isSelected = false, isDashed = false, fillOpacity, strokeWidth } = options
  const hex = color || "#4c8844"
  const opacity = fillOpacity ?? (isSelected ? 0.2 : 0.1)
  const weight = strokeWidth ?? (isSelected ? 3.5 : 2)
  return new Style({
    stroke: new Stroke({
      color: hex,
      width: weight,
      lineDash: isDashed ? [5, 5] : undefined,
    }),
    fill: new Fill({ color: hexToRgba(hex, opacity) }),
  })
}

// Cache point styles keyed by "color:radius". There are only as many distinct
// styles as there are category colours (typically < 10), so this map stays tiny.
// Without caching, every feature rebuild allocated 4 new objects per entity.
const _pointStyleCache = new Map<string, Style>()

export function createEntityPointStyle(color: string, radius = 6): Style {
  const key = `${color || "#2563eb"}:${radius}`
  const cached = _pointStyleCache.get(key)
  if (cached) return cached
  const style = new Style({
    image: new CircleStyle({
      radius,
      fill: new Fill({ color: color || "#2563eb" }),
      stroke: new Stroke({ color: "#ffffff", width: 1.5 }),
    }),
  })
  _pointStyleCache.set(key, style)
  return style
}


export function createPlacedPointStyle(): Style {
  return new Style({
    image: new CircleStyle({
      radius: 8,
      fill: new Fill({ color: "#ef4444" }),
      stroke: new Stroke({ color: "#ffffff", width: 2.5 }),
    }),
  })
}

export function createVertexStyle(color: string, index: number): Style {
  return new Style({
    image: new CircleStyle({
      radius: 10,
      fill: new Fill({ color: color || "#3b82f6" }),
      stroke: new Stroke({ color: "#ffffff", width: 2 }),
    }),
    text: new Text({
      text: String(index + 1),
      fill: new Fill({ color: "#ffffff" }),
      font: "bold 12px sans-serif",
    }),
  })
}

export function createAnchorStyle(isActive: boolean): Style {
  return new Style({
    image: new CircleStyle({
      radius: 7,
      fill: new Fill({ color: "#ffffff" }),
      stroke: new Stroke({
        color: isActive ? "#2563EB" : "#94A3B8",
        width: 2.5,
      }),
    }),
  })
}

// ─── Geometry helpers ─────────────────────────────────────────────────────────

/**
 * Converts GeoJSON geometry (WGS84) to an array of EPSG:3857 coordinate rings.
 * Each ring is an array of [x, y] coordinates (no closing point).
 */
export function geoJSONToRings(geom: unknown): Coordinate[][] {
  const features = readGeoJSONFeatures(geom)
  const rings: Coordinate[][] = []
  for (const feature of features) {
    const geometry = feature.getGeometry()
    if (geometry instanceof Polygon) {
      const ring = geometry.getCoordinates()[0]
      rings.push(ring.slice(0, -1)) // remove closing point
    } else if (geometry instanceof MultiPolygon) {
      for (const poly of geometry.getPolygons()) {
        const ring = poly.getCoordinates()[0]
        rings.push(ring.slice(0, -1))
      }
    }
  }
  return rings
}

/**
 * Converts EPSG:3857 coordinate rings to a GeoJSON geometry (WGS84).
 * A single ring produces a Polygon; multiple rings produce a MultiPolygon.
 */
export function ringsToGeoJSON(
  rings: Coordinate[][],
):
  | Extract<GeoJsonGeometry, { type: "Polygon" }>
  | Extract<GeoJsonGeometry, { type: "MultiPolygon" }>
  | null {
  const valid = rings.filter((r) => r.length >= 3)
  if (valid.length === 0) return null

  if (valid.length === 1) {
    const closed = [...valid[0], valid[0][0]]
    const poly = new Polygon([closed])
    return geometryToGeoJSON(poly) as Extract<GeoJsonGeometry, { type: "Polygon" }>
  }

  const polys = valid.map((ring) => {
    const closed = [...ring, ring[0]]
    return new Polygon([closed])
  })
  const multi = new MultiPolygon(polys.map((p) => p.getCoordinates()))
  return geometryToGeoJSON(multi) as Extract<GeoJsonGeometry, { type: "MultiPolygon" }>
}

export function createPlacedPolygonStyle(color = "#3b82f6"): Style {
  return new Style({
    stroke: new Stroke({ color, width: 2.5 }),
    fill: new Fill({ color: hexToRgba(color, 0.2) }),
  })
}
