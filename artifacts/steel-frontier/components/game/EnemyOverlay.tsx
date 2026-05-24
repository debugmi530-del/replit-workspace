import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Enemy } from '@/constants/gameData';

const { width: SW, height: SH } = Dimensions.get('window');
const FOV = Math.PI / 3;

const ENEMY_COLORS: Record<string, string> = {
  marauder: '#8B4513',
  mercenary: '#4A5568',
  mutant: '#6B8E23',
  sniper: '#2F4F4F',
  berserker: '#8B0000',
  mega_mutant: '#4B0082',
};

interface Props {
  enemies: Enemy[];
  px: number; py: number; angle: number;
}

function project(px: number, py: number, pAngle: number, ex: number, ey: number) {
  const dx = ex - px;
  const dy = ey - py;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 0.3) return null;

  let relAngle = Math.atan2(dy, dx) - pAngle;
  while (relAngle > Math.PI) relAngle -= 2 * Math.PI;
  while (relAngle < -Math.PI) relAngle += 2 * Math.PI;

  if (Math.abs(relAngle) > FOV * 0.6) return null;

  const screenX = SW * (0.5 + relAngle / FOV);
  const spriteH = Math.min(SH * 0.75, (SH * 0.65) / dist);
  const spriteW = spriteH * 0.5;
  const spriteY = (SH - spriteH) / 2;

  return { screenX, spriteH, spriteW, spriteY, dist };
}

export default function EnemyOverlay({ enemies, px, py, angle }: Props) {
  const visible = enemies
    .filter(e => e.state !== 'dead')
    .map(e => {
      const proj = project(px, py, angle, e.x, e.y);
      return proj ? { enemy: e, ...proj } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (b!.dist - a!.dist));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {visible.map(v => {
        if (!v) return null;
        const { enemy, screenX, spriteH, spriteW, spriteY, dist } = v;
        const hpPct = enemy.health / enemy.maxHealth;
        const color = ENEMY_COLORS[enemy.type] ?? '#555';
        const opacity = Math.max(0.4, 1 - dist / 18);

        return (
          <View
            key={enemy.id}
            style={[styles.sprite, {
              left: screenX - spriteW / 2,
              top: spriteY,
              width: spriteW,
              height: spriteH,
              opacity,
            }]}
          >
            {/* Body */}
            <View style={[styles.body, { backgroundColor: color, width: spriteW * 0.7, height: spriteH * 0.55 }]} />
            {/* Head */}
            <View style={[styles.head, { backgroundColor: color, width: spriteW * 0.4, height: spriteW * 0.4, borderRadius: spriteW * 0.2 }]} />
            {/* Health bar */}
            {dist < 8 && (
              <View style={[styles.hpBar, { width: spriteW }]}>
                <View style={[styles.hpFill, { width: `${hpPct * 100}%` }]} />
              </View>
            )}
            {/* Name - only close */}
            {dist < 5 && (
              <Text style={styles.enemyName}>{enemy.name}</Text>
            )}
            {/* Alert indicator */}
            {enemy.state === 'chase' && (
              <Text style={styles.alertIcon}>!</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sprite: { position: 'absolute', alignItems: 'center', justifyContent: 'flex-end' },
  body: { borderRadius: 3 },
  head: { position: 'absolute', top: 0 },
  hpBar: { height: 3, backgroundColor: 'rgba(0,0,0,0.5)', marginTop: 3 },
  hpFill: { height: '100%', backgroundColor: '#CC2222' },
  enemyName: { color: '#FFF', fontSize: 9, fontWeight: '700', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 3, borderRadius: 2 },
  alertIcon: { position: 'absolute', top: -18, fontSize: 16, fontWeight: '900', color: '#FF4400' },
});
