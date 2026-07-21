import type { GeoJsonGeometry } from "@/types/GeoJSON"

export type DrawPoint = {
  lat: number
  lng: number
}

/**
 * API GeoJSON rings are WGS84 `[lon, lat]`. Convert to the `DrawPoint`
 * `{lat, lng}` shape used by the draw map components, dropping the closing
 * point if the ring is closed.
 */
function dataRingToDrawPoints(ring: number[][]): DrawPoint[] {
  const first = ring[0]
  const last = ring[ring.length - 1]
  const open =
    first && last && first[0] === last[0] && first[1] === last[1]
      ? ring.slice(0, -1)
      : ring
  return open.map(([lon, lat]) => ({ lat, lng: lon }))
}

export function closeRing(points: DrawPoint[]): number[][] {
  if (points.length < 3) return []
  const ring = points.map((point) => [point.lng, point.lat])
  const first = ring[0]
  const last = ring[ring.length - 1]
  if (!first || !last) return ring
  const isClosed = first[0] === last[0] && first[1] === last[1]
  return isClosed ? ring : [...ring, first]
}

export function toGeoJsonGeometry(polygons: DrawPoint[][]): GeoJsonGeometry {
  const validPolygons = polygons.filter((polygon) => polygon.length >= 3)
  if (validPolygons.length === 0) throw new Error("At least one polygon is required.")
  
  if (validPolygons.length === 1) {
    return { type: "Polygon", coordinates: [closeRing(validPolygons[0])] }
  }
  return { type: "MultiPolygon", coordinates: validPolygons.map((polygon) => [closeRing(polygon)]) }
}

export function fromGeoJsonGeometry(geom: GeoJsonGeometry | null): DrawPoint[][] {
  if (!geom) return []
  if (geom.type === "Polygon") {
    return [dataRingToDrawPoints(geom.coordinates[0])]
  }
  if (geom.type === "MultiPolygon") {
    return geom.coordinates.map((poly) => dataRingToDrawPoints(poly[0]))
  }
  return []
}