import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, Modal, Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import EnemyOverlay from '@/components/game/EnemyOverlay';
import HUD from '@/components/game/HUD';
import RaycastEngine from '@/components/game/RaycastEngine';
import TouchControls from '@/components/game/TouchControls';
import WeaponView from '@/components/game/WeaponView';
import { Enemy, ENEMY_TEMPLATES, EnemyType, WEAPONS, WeaponId } from '@/constants/gameData';
import { ENEMY_SPAWNS, MAPS, PLAYER_STARTS } from '@/constants/worldMap';
import { useGame } from '@/context/GameContext';

const { width: SW, height: SH } = Dimensions.get('window');
const MOVE_SPEED = 0.07;
const ROT_SPEED = 0.0025;

let enemyIdCounter = 0;
function makeEnemy(type: EnemyType, x: number, y: number): Enemy {
  const tmpl = ENEMY_TEMPLATES[type];
  return { ...tmpl, id: `e_${++enemyIdCounter}`, x, y, angle: 0, state: 'patrol', lastAttack: 0 };
}

export default function GameScreen() {
  const { state, dispatch } = useGame();
  const [, setTick] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [isShooting, setIsShooting] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);

  const gs = useRef({
    px: PLAYER_STARTS[state.currentZone]?.x ?? 2.5,
    py: PLAYER_STARTS[state.currentZone]?.y ?? 2.5,
    angle: PLAYER_STARTS[state.currentZone]?.angle ?? 0,
    health: state.maxHealth,
    armor: state.maxArmor,
    ammo: { ...state.ammo },
    currentWeapon: state.currentWeapon,
    ownedWeapons: [...state.ownedWeapons],
    score: 0,
    kills: 0,
    crouching: false,
    dayTime: 10,
    moveX: 0, moveY: 0,
    lastShot: 0,
    enemies: (ENEMY_SPAWNS[state.currentZone] ?? []).map(s => makeEnemy(s.type as EnemyType, s.x, s.y)),
    reloading: false,
  });

  const map = MAPS[state.currentZone] ?? MAPS['factory'];

  const shoot = useCallback(() => {
    const g = gs.current;
    const weapon = WEAPONS[g.currentWeapon];
    if (!weapon || g.reloading) return;
    if (g.ammo[g.currentWeapon] <= 0) {
      triggerReload();
      return;
    }

    const now = Date.now();
    const fireInterval = 1000 / weapon.fireRate;
    if (now - g.lastShot < fireInterval) return;
    g.lastShot = now;

    g.ammo[g.currentWeapon] = Math.max(0, g.ammo[g.currentWeapon] - 1);
    setIsShooting(true);
    setTimeout(() => setIsShooting(false), 100);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Check hit
    const RAY_STEPS = 60;
    let hitEnemy: Enemy | null = null;
    let closestDist = weapon.range;

    for (const enemy of g.enemies) {
      if (enemy.state === 'dead') continue;
      const dx = enemy.x - g.px;
      const dy = enemy.y - g.py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > weapon.range) continue;
      let relAngle = Math.atan2(dy, dx) - g.angle;
      while (relAngle > Math.PI) relAngle -= 2 * Math.PI;
      while (relAngle < -Math.PI) relAngle += 2 * Math.PI;
      if (Math.abs(relAngle) < 0.15 && dist < closestDist) {
        closestDist = dist;
        hitEnemy = enemy;
      }
    }

    if (hitEnemy) {
      const accuracyBonus = 1 + (state.stats.accuracy - 1) * 0.1;
      const damage = Math.floor(weapon.damage * accuracyBonus * (0.8 + Math.random() * 0.4));
      hitEnemy.health -= damage;
      g.score += damage;

      if (hitEnemy.health <= 0) {
        hitEnemy.state = 'dead';
        hitEnemy.health = 0;
        g.kills++;
        g.score += 100;
        const lootGold = hitEnemy.loot.gold + Math.floor(Math.random() * 20);
        dispatch({ type: 'ADD_GOLD', amount: lootGold });
        dispatch({ type: 'ADD_XP', amount: 50 });
        dispatch({ type: 'ADD_KILL' });
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
    setTick(t => t + 1);
  }, [state]);

  const triggerReload = useCallback(() => {
    const g = gs.current;
    if (g.reloading) return;
    const weapon = WEAPONS[g.currentWeapon];
    if (!weapon) return;
    g.reloading = true;
    setIsReloading(true);
    setTimeout(() => {
      g.ammo[g.currentWeapon] = weapon.ammoCapacity;
      g.reloading = false;
      setIsReloading(false);
      setTick(t => t + 1);
    }, weapon.reloadTime * 1000);
  }, []);

  const switchWeapon = useCallback(() => {
    const g = gs.current;
    const weapons = g.ownedWeapons;
    const idx = weapons.indexOf(g.currentWeapon);
    g.currentWeapon = weapons[(idx + 1) % weapons.length];
    setTick(t => t + 1);
  }, []);

  // Main game loop
  useEffect(() => {
    const interval = setInterval(() => {
      const g = gs.current;
      const speed = (g.crouching ? MOVE_SPEED * 0.45 : MOVE_SPEED) * (1 + (state.stats.speed - 1) * 0.08);

      // Movement
      if (Math.abs(g.moveX) > 0.08 || Math.abs(g.moveY) > 0.08) {
        const fwdX = Math.cos(g.angle) * (-g.moveY) * speed;
        const fwdY = Math.sin(g.angle) * (-g.moveY) * speed;
        const strX = Math.cos(g.angle + Math.PI / 2) * g.moveX * speed;
        const strY = Math.sin(g.angle + Math.PI / 2) * g.moveX * speed;
        const nx = g.px + fwdX + strX;
        const ny = g.py + fwdY + strY;
        const mapRow = map[Math.floor(ny)] ?? [];
        const cellX = (map[Math.floor(g.py)] ?? [])[Math.floor(nx)] ?? 0;
        const cellY = mapRow[Math.floor(g.px)] ?? 0;
        if (cellX === 0) g.px = nx;
        if (cellY === 0) g.py = ny;
      }

      // Day cycle
      g.dayTime = (g.dayTime + 0.002) % 24;

      // Enemy AI
      for (const enemy of g.enemies) {
        if (enemy.state === 'dead') continue;
        const dx = g.px - enemy.x;
        const dy = g.py - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < enemy.alertRadius) {
          if (dist < enemy.attackRadius) {
            enemy.state = 'attack';
            const now = Date.now();
            if (now - enemy.lastAttack >= enemy.attackCooldown) {
              enemy.lastAttack = now;
              const dmg = enemy.damage * (0.8 + Math.random() * 0.4);
              const armorAbsorb = Math.min(g.armor, dmg * 0.6);
              g.armor = Math.max(0, g.armor - armorAbsorb);
              g.health = Math.max(0, g.health - (dmg - armorAbsorb));
              if (g.health <= 0) {
                clearInterval(interval);
                handleDeath();
                return;
              }
              setDamageFlash(true);
              setTimeout(() => setDamageFlash(false), 200);
            }
          } else {
            enemy.state = 'chase';
            const speed2 = enemy.speed;
            const norm = dist > 0 ? 1 / dist : 0;
            const nx = enemy.x + dx * norm * speed2;
            const ny = enemy.y + dy * norm * speed2;
            const cellX = (map[Math.floor(enemy.y)] ?? [])[Math.floor(nx)] ?? 0;
            const cellY = (map[Math.floor(ny)] ?? [])[Math.floor(enemy.x)] ?? 0;
            if (cellX === 0) enemy.x = nx;
            if (cellY === 0) enemy.y = ny;
          }
        } else {
          enemy.state = 'patrol';
          // Simple patrol: random drift
          const pangle = Math.random() * 2 * Math.PI;
          const pnx = enemy.x + Math.cos(pangle) * enemy.speed * 0.3;
          const pny = enemy.y + Math.sin(pangle) * enemy.speed * 0.3;
          const cellX = (map[Math.floor(enemy.y)] ?? [])[Math.floor(pnx)] ?? 0;
          const cellY = (map[Math.floor(pny)] ?? [])[Math.floor(enemy.x)] ?? 0;
          if (cellX === 0) enemy.x = pnx;
          if (cellY === 0) enemy.y = pny;
        }
      }

      setTick(t => t + 1);
    }, 50);

    return () => clearInterval(interval);
  }, [state.currentZone, state.stats.speed]);

  const handleDeath = () => {
    dispatch({ type: 'ADD_DEATH' });
    Alert.alert('ВЫ ПОГИБЛИ', `Счёт: ${gs.current.score}\nУбийств: ${gs.current.kills}`, [
      { text: 'МЕНЮ', onPress: () => router.replace('/') },
      { text: 'СНОВА', onPress: () => { resetGame(); } },
    ]);
  };

  const resetGame = () => {
    const g = gs.current;
    g.health = state.maxHealth;
    g.armor = state.maxArmor;
    g.ammo = { ...state.ammo };
    g.px = PLAYER_STARTS[state.currentZone]?.x ?? 2.5;
    g.py = PLAYER_STARTS[state.currentZone]?.y ?? 2.5;
    g.angle = 0;
    g.score = 0; g.kills = 0;
    g.enemies = (ENEMY_SPAWNS[state.currentZone] ?? []).map(s => makeEnemy(s.type as EnemyType, s.x, s.y));
    setTick(t => t + 1);
  };

  const g = gs.current;
  const aliveEnemies = g.enemies.filter(e => e.state !== 'dead');

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <RaycastEngine
        map={map}
        px={g.px} py={g.py} angle={g.angle}
        dayTime={g.dayTime}
      />

      <EnemyOverlay
        enemies={g.enemies}
        px={g.px} py={g.py} angle={g.angle}
      />

      {/* Damage flash */}
      {damageFlash && <View style={styles.damageFlash} />}

      <WeaponView
        weapon={g.currentWeapon}
        isShooting={isShooting}
        isReloading={isReloading}
        crouching={g.crouching}
      />

      <HUD
        health={g.health} maxHealth={state.maxHealth}
        armor={g.armor} maxArmor={state.maxArmor}
        ammo={g.ammo[g.currentWeapon] ?? 0}
        maxAmmo={WEAPONS[g.currentWeapon]?.ammoCapacity ?? 1}
        currentWeapon={g.currentWeapon}
        score={g.score} kills={g.kills}
        px={g.px} py={g.py} angle={g.angle}
        map={map}
        zone={state.currentZone}
        isDay={g.dayTime >= 6 && g.dayTime <= 20}
        enemyCount={aliveEnemies.length}
      />

      {/* Reload indicator */}
      {isReloading && (
        <View style={styles.reloadIndicator}>
          <Text style={styles.reloadText}>ПЕРЕЗАРЯДКА...</Text>
        </View>
      )}

      <TouchControls
        onMove={(dx, dy) => { gs.current.moveX = dx; gs.current.moveY = dy; }}
        onLook={(delta) => { gs.current.angle += delta * ROT_SPEED * state.sensitivity; }}
        onFire={shoot}
        onCrouch={() => { gs.current.crouching = !gs.current.crouching; setTick(t => t + 1); }}
        onReload={triggerReload}
        onSwitchWeapon={switchWeapon}
        onOpenMenu={() => setShowMenu(true)}
        crouching={g.crouching}
        isFiring={isShooting}
      />

      {/* Pause Menu */}
      <Modal visible={showMenu} transparent animationType="fade">
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseMenu}>
            <Text style={styles.pauseTitle}>ПАУЗА</Text>
            <View style={styles.pauseStats}>
              <Text style={styles.pauseStat}>Счёт: {g.score}</Text>
              <Text style={styles.pauseStat}>Убийств: {g.kills}</Text>
              <Text style={styles.pauseStat}>Здоровье: {g.health}</Text>
            </View>
            <TouchableOpacity style={styles.pauseBtn} onPress={() => setShowMenu(false)}>
              <Text style={styles.pauseBtnText}>ПРОДОЛЖИТЬ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pauseBtn, styles.pauseBtnSecondary]} onPress={() => { setShowMenu(false); dispatch({ type: 'UPDATE_SCORE', score: g.score }); router.replace('/'); }}>
              <Text style={[styles.pauseBtnText, { color: '#888' }]}>В МЕНЮ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  damageFlash: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(200,0,0,0.3)', zIndex: 50 },
  reloadIndicator: { position: 'absolute', bottom: 200, alignSelf: 'center', backgroundColor: 'rgba(10,10,15,0.85)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 4, borderWidth: 1, borderColor: '#C8A84B' },
  reloadText: { color: '#C8A84B', fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  pauseOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  pauseMenu: { width: 280, backgroundColor: '#141418', borderWidth: 1, borderColor: '#C8A84B', borderRadius: 6, padding: 24, alignItems: 'center' },
  pauseTitle: { color: '#C8A84B', fontSize: 24, fontWeight: '900', letterSpacing: 3, marginBottom: 16 },
  pauseStats: { marginBottom: 20, alignItems: 'center', gap: 4 },
  pauseStat: { color: '#888', fontSize: 13 },
  pauseBtn: { width: '100%', paddingVertical: 13, backgroundColor: '#1E2430', borderWidth: 1.5, borderColor: '#C8A84B', borderRadius: 4, alignItems: 'center', marginBottom: 10 },
  pauseBtnSecondary: { borderColor: '#333', backgroundColor: 'transparent' },
  pauseBtnText: { color: '#C8A84B', fontSize: 14, fontWeight: '800', letterSpacing: 1.5 },
});
