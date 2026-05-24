import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { WeaponId, WEAPONS } from '@/constants/gameData';
import { GameMap } from '@/constants/worldMap';

const { width: SW } = Dimensions.get('window');
const MM_SIZE = 110;
const MM_SCALE = 5;

interface Props {
  health: number; maxHealth: number;
  armor: number; maxArmor: number;
  ammo: number; maxAmmo: number;
  currentWeapon: WeaponId;
  score: number; kills: number;
  px: number; py: number; angle: number;
  map: GameMap;
  zone: string;
  isDay: boolean;
  enemyCount: number;
}

export default function HUD({ health, maxHealth, armor, maxArmor, ammo, maxAmmo, currentWeapon, score, kills, px, py, angle, map, zone, isDay, enemyCount }: Props) {
  const weapon = WEAPONS[currentWeapon];
  const hpPct = Math.max(0, health / maxHealth);
  const arPct = Math.max(0, armor / maxArmor);
  const ammoPct = maxAmmo > 0 ? ammo / maxAmmo : 0;
  const hpColor = hpPct > 0.5 ? '#22CC55' : hpPct > 0.25 ? '#FFAA00' : '#CC2222';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Crosshair */}
      <View style={styles.crosshairH} />
      <View style={styles.crosshairV} />
      <View style={styles.crosshairDot} />

      {/* Top left - Health & Armor */}
      <View style={styles.topLeft}>
        <View style={styles.statRow}>
          <Feather name="heart" size={12} color={hpColor} />
          <View style={[styles.bar, { width: 100 }]}>
            <View style={[styles.barFill, { width: `${hpPct * 100}%`, backgroundColor: hpColor }]} />
          </View>
          <Text style={[styles.statValue, { color: hpColor }]}>{health}</Text>
        </View>
        <View style={styles.statRow}>
          <Feather name="shield" size={12} color="#3388FF" />
          <View style={[styles.bar, { width: 100 }]}>
            <View style={[styles.barFill, { width: `${arPct * 100}%`, backgroundColor: '#3388FF' }]} />
          </View>
          <Text style={[styles.statValue, { color: '#3388FF' }]}>{armor}</Text>
        </View>
      </View>

      {/* Top right - Score / Kills */}
      <View style={styles.topRight}>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>СЧЁТ</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
        <View style={styles.scoreBox}>
          <Feather name="target" size={10} color="#C8A84B" />
          <Text style={styles.killCount}>{kills}</Text>
        </View>
      </View>

      {/* Zone / time info */}
      <View style={styles.zoneInfo}>
        <Feather name={isDay ? 'sun' : 'moon'} size={10} color="#666" />
        <Text style={styles.zoneText}>{zone.toUpperCase()}</Text>
        {enemyCount > 0 && <Text style={styles.enemyCount}>👁 {enemyCount}</Text>}
      </View>

      {/* Bottom left - Weapon & Ammo */}
      <View style={styles.bottomLeft}>
        <Text style={styles.weaponName}>{weapon?.name ?? '—'}</Text>
        <View style={styles.ammoRow}>
          <Text style={[styles.ammoMain, { color: ammo <= 5 ? '#CC2222' : '#FF8800' }]}>{ammo}</Text>
          <Text style={styles.ammoSep}>/</Text>
          <Text style={styles.ammoReserve}>{maxAmmo}</Text>
        </View>
        <View style={[styles.bar, { width: 80, marginTop: 3 }]}>
          <View style={[styles.barFill, { width: `${ammoPct * 100}%`, backgroundColor: '#FF8800' }]} />
        </View>
      </View>

      {/* Mini-map */}
      <View style={styles.minimap}>
        {map.slice(0, 20).map((row, ry) =>
          row.slice(0, 20).map((cell, rx) => {
            const isPlayer = Math.floor(px) === rx && Math.floor(py) === ry;
            if (cell === 0 && !isPlayer) return null;
            return (
              <View
                key={`${ry}-${rx}`}
                style={{
                  position: 'absolute',
                  left: rx * MM_SCALE,
                  top: ry * MM_SCALE,
                  width: MM_SCALE - 0.5,
                  height: MM_SCALE - 0.5,
                  backgroundColor: isPlayer ? '#C8A84B' : `rgba(150,130,110,0.8)`,
                  borderRadius: isPlayer ? 2 : 0,
                }}
              />
            );
          })
        )}
        {/* Player direction arrow */}
        <View style={{
          position: 'absolute',
          left: Math.floor(px) * MM_SCALE + 1,
          top: Math.floor(py) * MM_SCALE + 1,
          width: 6, height: 6, borderRadius: 3,
          backgroundColor: '#C8A84B',
        }} />
      </View>
    </View>
  );
}

const CX = SW / 2;
const styles = StyleSheet.create({
  crosshairH: { position: 'absolute', left: CX - 12, top: '50%', width: 24, height: 1.5, backgroundColor: 'rgba(255,255,255,0.8)' },
  crosshairV: { position: 'absolute', left: CX - 0.75, top: '50%', marginTop: -12, width: 1.5, height: 24, backgroundColor: 'rgba(255,255,255,0.8)' },
  crosshairDot: { position: 'absolute', left: CX - 2, top: '50%', marginTop: -2, width: 4, height: 4, borderRadius: 2, backgroundColor: '#CC2222' },
  topLeft: { position: 'absolute', top: 14, left: 55, gap: 5 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  bar: { height: 6, backgroundColor: 'rgba(30,30,40,0.8)', borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  statValue: { fontSize: 11, fontWeight: '700', minWidth: 28 },
  topRight: { position: 'absolute', top: 14, right: 14, alignItems: 'flex-end', gap: 4 },
  scoreBox: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(10,10,15,0.7)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  scoreLabel: { color: '#666', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  scoreValue: { color: '#C8A84B', fontSize: 13, fontWeight: '800' },
  killCount: { color: '#C8A84B', fontSize: 12, fontWeight: '700' },
  zoneInfo: { position: 'absolute', top: 14, left: '50%', transform: [{ translateX: -40 }], flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(10,10,15,0.6)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  zoneText: { color: '#666', fontSize: 9, fontWeight: '600', letterSpacing: 1 },
  enemyCount: { color: '#CC4444', fontSize: 9 },
  bottomLeft: { position: 'absolute', bottom: 28, left: 18 },
  weaponName: { color: '#C8A84B', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  ammoRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2, marginTop: 2 },
  ammoMain: { fontSize: 32, fontWeight: '900', fontFamily: 'Inter_700Bold' },
  ammoSep: { color: '#444', fontSize: 18, fontWeight: '400' },
  ammoReserve: { color: '#666', fontSize: 16, fontWeight: '500' },
  minimap: { position: 'absolute', top: 60, right: 14, width: MM_SIZE, height: MM_SIZE, backgroundColor: 'rgba(10,10,15,0.75)', borderRadius: 4, borderWidth: 1, borderColor: 'rgba(200,168,75,0.3)', overflow: 'hidden' },
});
