// Генерирует точечную сетку континентов из Natural Earth 110m land GeoJSON.
// Выход: src/data/world-dots.json — массив [x, y] в координатах viewBox 720x320.
import { readFileSync, writeFileSync } from 'node:fs';

const W = 720, H = 320;
// Обрезаем Антарктиду и излишние широты: lat от 78N до -58S
const LAT_TOP = 78, LAT_BOTTOM = -58;
const STEP = 2.5; // шаг сетки в градусах

const geo = JSON.parse(
  readFileSync('/private/var/folders/zh/qkpvgpsd5lz228rmyvqwlcpr0000gn/T/opencode/ne_110m_land.geojson', 'utf8')
);

// Собираем все кольца полигонов
const rings = [];
for (const f of geo.features) {
  const g = f.geometry;
  if (g.type === 'Polygon') rings.push(...g.coordinates);
  else if (g.type === 'MultiPolygon') for (const p of g.coordinates) rings.push(...p);
}

// Point-in-polygon с учётом обхода (each ring: even-odd)
function inRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function isLand(lon, lat) {
  let winding = 0;
  for (const ring of rings) {
    // bbox-фильтр для скорости
    let minx = 180, maxx = -180, miny = 90, maxy = -90;
    for (const [x, y] of ring) {
      if (x < minx) minx = x; if (x > maxx) maxx = x;
      if (y < miny) miny = y; if (y > maxy) maxy = y;
    }
    if (lon < minx || lon > maxx || lat < miny || lat > maxy) continue;
    if (inRing(lon, lat, ring)) winding++;
  }
  return winding % 2 === 1;
}

const dots = [];
for (let lat = LAT_TOP; lat >= LAT_BOTTOM; lat -= STEP) {
  for (let lon = -180; lon < 180; lon += STEP) {
    if (isLand(lon, lat)) {
      const x = +(((lon + 180) / 360) * W).toFixed(1);
      const y = +(((LAT_TOP - lat) / (LAT_TOP - LAT_BOTTOM)) * H).toFixed(1);
      dots.push([x, y]);
    }
  }
}

writeFileSync(
  new URL('../src/data/world-dots.json', import.meta.url),
  JSON.stringify({ w: W, h: H, dots })
);
console.log('dots:', dots.length);
