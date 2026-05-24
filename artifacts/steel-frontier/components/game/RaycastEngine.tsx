import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { GameMap } from '@/constants/worldMap';

const { width: SW, height: SH } = Dimensions.get('window');
const NUM_RAYS = 90;
const FOV = Math.PI / 3;
const HALF_FOV = FOV / 2;
const MAX_DEPTH = 22;
const COL_W = SW / NUM_RAYS;

const WALL_COLORS: Record<number, [number, number, number]> = {
  1: [110, 95, 78],
  2: [72, 95, 112],
  3: [138, 78, 58],
  4: [92, 115, 72],
};

function castRay(map: GameMap, px: number, py: number, angle: number) {
  const rdx = Math.cos(angle);
  const rdy = Math.sin(angle);
  let mx = Math.floor(px);
  let my = Math.floor(py);
  const ddx = Math.abs(rdx) < 0.00001 ? 1e30 : Math.abs(1 / rdx);
  const ddy = Math.abs(rdy) < 0.00001 ? 1e30 : Math.abs(1 / rdy);
  let stepX: number, stepY: number, sdx: number, sdy: number;
  if (rdx < 0) { stepX = -1; sdx = (px - mx) * ddx; } else { stepX = 1; sdx = (mx + 1 - px) * ddx; }
  if (rdy < 0) { stepY = -1; sdy = (py - my) * ddy; } else { stepY = 1; sdy = (my + 1 - py) * ddy; }
  let side = 0;
  for (let d = 0; d < MAX_DEPTH; d++) {
    if (sdx < sdy) { sdx += ddx; mx += stepX; side = 0; }
    else { sdy += ddy; my += stepY; side = 1; }
    const cell = (map[my] ?? [])[mx] ?? 0;
    if (cell > 0) {
      const dist = side === 0 ? sdx - ddx : sdy - ddy;
      return { dist: Math.max(0.1, dist), wallType: cell, side };
    }
  }
  return { dist: MAX_DEPTH, wallType: 1, side: 0 };
}

interface Props {
  map: GameMap;
  px: number; py: number; angle: number;
  dayTime: number;
}

interface ColData { key: number; left: number; wallTop: number; wallH: number; color: string }

export default function RaycastEngine({ map, px, py, angle, dayTime }: Props) {
  const isNight = dayTime < 6 || dayTime > 20;
  const ambient = isNight ? 0.38 : 0.95;

  const columns = useMemo<ColData[]>(() => {
    const result: ColData[] = [];
    for (let i = 0; i < NUM_RAYS; i++) {
      const rayAngle = angle - HALF_FOV + (i / NUM_RAYS) * FOV;
      const { dist, wallType, side } = castRay(map, px, py, rayAngle);
      const wallH = Math.min(SH, (SH * 0.88) / dist);
      const wallTop = (SH - wallH) / 2;
      const bright = Math.max(0.12, (1 - dist / MAX_DEPTH) * ambient);
      const dim = side === 1 ? 0.62 : 1.0;
      const base = WALL_COLORS[wallType] ?? WALL_COLORS[1];
      const r = Math.floor(base[0] * bright * dim);
      const g = Math.floor(base[1] * bright * dim);
      const b = Math.floor(base[2] * bright * dim);
      result.push({ key: i, left: i * COL_W, wallTop, wallH, color: `rgb(${r},${g},${b})` });
    }
    return result;
  }, [map, px, py, angle, dayTime]);

  const ceilColor = isNight ? '#06060A' : '#141428';
  const floorColor = isNight ? '#0D0D0F' : '#18181A';

  return (
    <View style={styles.container}>
      <View style={[styles.ceiling, { backgroundColor: ceilColor }]} />
      <View style={[styles.floor, { backgroundColor: floorColor }]} />
      {columns.map(col => (
        <View
          key={col.key}
          style={{
            position: 'absolute',
            left: col.left,
            top: col.wallTop,
            width: COL_W + 0.8,
            height: col.wallH,
            backgroundColor: col.color,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: SW, height: SH, overflow: 'hidden' },
  ceiling: { position: 'absolute', top: 0, left: 0, right: 0, height: SH / 2 },
  floor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: SH / 2 },
});
