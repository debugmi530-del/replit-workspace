import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ZONES } from '@/constants/gameData';
import { useGame } from '@/context/GameContext';

const DIFFICULTY_COLORS = ['#22CC55', '#88CC22', '#FFAA00', '#FF6600', '#CC2222', '#8800CC'];
const DIFFICULTY_LABELS = ['НОВИЧОК', 'ЛЁГКИЙ', 'СРЕДНИЙ', 'СЛОЖНЫЙ', 'ВЕТЕРАН', 'ЛЕГЕНДА'];

const ZONE_ICONS: Record<string, string> = {
  factory: 'settings', metro: 'navigation', forest: 'tree-pine',
  bunker: 'shield', airport: 'airplay', lab: 'activity',
  city: 'map-pin', boss: 'alert-triangle',
};

export default function WorldMapScreen() {
  const { state, dispatch } = useGame();

  const selectZone = (zoneId: string) => {
    if (!state.unlockedZones.includes(zoneId as any)) {
      const zone = ZONES.find(z => z.id === zoneId);
      Alert.alert('Зона заблокирована', `Требуется уровень ${zone?.unlockLevel}`);
      return;
    }
    Alert.alert(
      ZONES.find(z => z.id === zoneId)?.name ?? zoneId,
      'Отправиться в эту зону?',
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'В БОЙ', onPress: () => {
          dispatch({ type: 'SET_ZONE', zone: zoneId as any });
          router.replace('/game');
        }},
      ]
    );
  };

  const unlockZone = (zoneId: string) => {
    const zone = ZONES.find(z => z.id === zoneId);
    if (!zone) return;
    if (state.level < zone.unlockLevel) {
      Alert.alert('Недостаточный уровень', `Требуется уровень ${zone.unlockLevel}. Ваш уровень: ${state.level}`);
      return;
    }
    dispatch({ type: 'UNLOCK_ZONE', zone: zoneId as any });
    Alert.alert('Зона разблокирована!', zone.name);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>КАРТА МИРА</Text>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>УР. {state.level}</Text>
        </View>
      </View>

      {/* Current zone info */}
      <View style={styles.currentZone}>
        <Text style={styles.currentZoneLabel}>ТЕКУЩАЯ ЗОНА</Text>
        <Text style={styles.currentZoneName}>{ZONES.find(z => z.id === state.currentZone)?.name ?? '—'}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>ВСЕ ЗОНЫ</Text>
        {ZONES.map((zone, idx) => {
          const isUnlocked = state.unlockedZones.includes(zone.id as any);
          const isCompleted = state.completedZones.includes(zone.id as any);
          const isCurrent = state.currentZone === zone.id;
          const diffColor = DIFFICULTY_COLORS[zone.difficulty - 1] ?? '#888';
          const canUnlock = state.level >= zone.unlockLevel;

          return (
            <TouchableOpacity
              key={zone.id}
              style={[styles.zoneCard, isCurrent && styles.zoneCardCurrent, !isUnlocked && styles.zoneCardLocked]}
              onPress={() => isUnlocked ? selectZone(zone.id) : (canUnlock ? unlockZone(zone.id) : Alert.alert('Заблокировано', `Нужен уровень ${zone.unlockLevel}`))}
              activeOpacity={0.8}
            >
              <View style={[styles.zoneIcon, { borderColor: diffColor }]}>
                <Feather name={ZONE_ICONS[zone.id] as any ?? 'map-pin'} size={20} color={isUnlocked ? diffColor : '#333'} />
              </View>
              <View style={styles.zoneInfo}>
                <View style={styles.zoneNameRow}>
                  <Text style={[styles.zoneName, !isUnlocked && styles.zoneNameLocked]}>{zone.name}</Text>
                  {isCompleted && <Feather name="check-circle" size={14} color="#22CC55" />}
                  {isCurrent && !isCompleted && <View style={styles.currentDot} />}
                </View>
                <Text style={styles.zoneDesc}>{zone.description}</Text>
                <View style={styles.zoneTagRow}>
                  <View style={[styles.diffTag, { borderColor: diffColor }]}>
                    <Text style={[styles.diffText, { color: diffColor }]}>{DIFFICULTY_LABELS[zone.difficulty - 1]}</Text>
                  </View>
                  {zone.enemies.slice(0, 2).map(e => (
                    <View key={e} style={styles.enemyTag}>
                      <Text style={styles.enemyTagText}>{e}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={styles.zoneRight}>
                {!isUnlocked ? (
                  <View style={styles.lockInfo}>
                    <Feather name="lock" size={16} color={canUnlock ? '#C8A84B' : '#333'} />
                    <Text style={[styles.lockLevel, canUnlock && styles.lockLevelReady]}>УР.{zone.unlockLevel}</Text>
                  </View>
                ) : (
                  <Feather name="chevron-right" size={18} color={isCurrent ? '#C8A84B' : '#444'} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderBottomWidth: 1, borderColor: 'rgba(200,168,75,0.2)', gap: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, color: '#C8A84B', fontSize: 16, fontWeight: '900', letterSpacing: 3 },
  levelBadge: { backgroundColor: 'rgba(200,168,75,0.1)', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(200,168,75,0.3)' },
  levelText: { color: '#C8A84B', fontSize: 11, fontWeight: '800' },
  currentZone: { paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#0E0E16', borderBottomWidth: 1, borderColor: '#1A1A24' },
  currentZoneLabel: { color: '#444', fontSize: 10, fontWeight: '700', letterSpacing: 3, marginBottom: 2 },
  currentZoneName: { color: '#E8E0D0', fontSize: 20, fontWeight: '800' },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 10 },
  zoneCard: { marginHorizontal: 16, marginBottom: 10, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E1E28', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  zoneCardCurrent: { borderColor: '#C8A84B', backgroundColor: 'rgba(200,168,75,0.04)' },
  zoneCardLocked: { opacity: 0.6 },
  zoneIcon: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0A0C' },
  zoneInfo: { flex: 1, gap: 4 },
  zoneNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  zoneName: { color: '#E8E0D0', fontSize: 15, fontWeight: '700' },
  zoneNameLocked: { color: '#555' },
  currentDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C8A84B' },
  zoneDesc: { color: '#555', fontSize: 11 },
  zoneTagRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  diffTag: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 6, paddingVertical: 2 },
  diffText: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  enemyTag: { backgroundColor: '#1E1E28', borderRadius: 3, paddingHorizontal: 6, paddingVertical: 2 },
  enemyTagText: { color: '#555', fontSize: 9 },
  zoneRight: { alignItems: 'center' },
  lockInfo: { alignItems: 'center', gap: 2 },
  lockLevel: { color: '#333', fontSize: 9, fontWeight: '700' },
  lockLevelReady: { color: '#C8A84B' },
});
