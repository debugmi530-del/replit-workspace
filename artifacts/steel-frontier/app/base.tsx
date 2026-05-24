import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, ImageBackground, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BUILDINGS, BuildingId } from '@/constants/gameData';
import { useGame } from '@/context/GameContext';

export default function BaseScreen() {
  const { state, dispatch } = useGame();

  const upgrade = (id: BuildingId) => {
    const building = BUILDINGS.find(b => b.id === id);
    if (!building) return;
    const currentLevel = state.base[id];
    if (currentLevel >= building.maxLevel) {
      Alert.alert('Максимум', 'Здание на максимальном уровне');
      return;
    }
    const cost = building.costs[currentLevel];
    if (state.gold < cost) {
      Alert.alert('Недостаточно золота', `Нужно: ${cost} | У вас: ${state.gold}`);
      return;
    }
    Alert.alert(
      currentLevel === 0 ? 'Построить?' : 'Улучшить?',
      `${building.name} • ${cost} золота`,
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Подтвердить', onPress: () => {
          dispatch({ type: 'SPEND_GOLD', amount: cost });
          dispatch({ type: 'UPGRADE_BUILDING', building: id });
        }},
      ]
    );
  };

  const totalBuildings = Object.values(state.base).filter(l => l > 0).length;

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>БАЗА</Text>
        <View style={styles.goldChip}>
          <Feather name="star" size={12} color="#C8A84B" />
          <Text style={styles.goldText}>{state.gold}</Text>
        </View>
      </View>

      <ImageBackground source={require('@/assets/images/base_bg.png')} style={styles.baseBg} resizeMode="cover">
        <View style={styles.baseBgOverlay}>
          <View style={styles.baseStats}>
            <Text style={styles.baseStatsTitle}>УРОВЕНЬ БАЗЫ</Text>
            <Text style={styles.baseStatsValue}>{totalBuildings}</Text>
            <Text style={styles.baseStatsLabel}>СТРОЕНИЙ АКТИВНО</Text>
          </View>
        </View>
      </ImageBackground>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>СТРОЕНИЯ</Text>
        {BUILDINGS.map(building => {
          const currentLevel = state.base[building.id as BuildingId];
          const isMaxed = currentLevel >= building.maxLevel;
          const cost = isMaxed ? 0 : building.costs[currentLevel];
          const canAfford = state.gold >= cost;

          return (
            <TouchableOpacity
              key={building.id}
              style={styles.buildingCard}
              onPress={() => upgrade(building.id as BuildingId)}
              activeOpacity={0.8}
            >
              <View style={styles.buildingLeft}>
                <View style={[styles.buildingIcon, currentLevel > 0 && styles.buildingIconActive]}>
                  <Feather name={building.icon as any} size={20} color={currentLevel > 0 ? '#C8A84B' : '#444'} />
                </View>
                <View style={styles.buildingInfo}>
                  <View style={styles.buildingNameRow}>
                    <Text style={styles.buildingName}>{building.name}</Text>
                    <View style={styles.levelPills}>
                      {Array.from({ length: building.maxLevel }).map((_, i) => (
                        <View key={i} style={[styles.levelPill, i < currentLevel && styles.levelPillActive]} />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.buildingDesc}>{building.description}</Text>
                  {currentLevel > 0 && (
                    <Text style={styles.buildingBonus}>✓ {building.bonuses[currentLevel - 1]}</Text>
                  )}
                </View>
              </View>
              <View style={styles.buildingRight}>
                {isMaxed ? (
                  <View style={styles.maxedBadge}>
                    <Text style={styles.maxedText}>МАКС</Text>
                  </View>
                ) : (
                  <View style={[styles.costBadge, !canAfford && styles.costBadgeDisabled]}>
                    <Text style={[styles.costText, !canAfford && styles.costTextDisabled]}>
                      {currentLevel === 0 ? 'ПОСТРОИТЬ' : 'УЛ.'}{'\n'}{cost}⭐
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Buffs summary */}
        <Text style={styles.sectionTitle}>БОНУСЫ БАЗЫ</Text>
        <View style={styles.buffsCard}>
          {state.base.medical > 0 && <Text style={styles.buffLine}>🏥 +{state.base.medical * 25} к максимальному здоровью</Text>}
          {state.base.armory > 0 && <Text style={styles.buffLine}>🔫 +{state.base.armory * 10}% к урону оружия</Text>}
          {state.base.barracks > 0 && <Text style={styles.buffLine}>🏠 Компаньон уровень +{state.base.barracks}</Text>}
          {state.base.storage > 0 && <Text style={styles.buffLine}>📦 +{state.base.storage * 5} слотов инвентаря</Text>}
          {state.base.workshop > 0 && <Text style={styles.buffLine}>🔧 Крафтинг уровень {state.base.workshop}</Text>}
          {state.base.watchtower > 0 && <Text style={styles.buffLine}>👁 Радар врагов: {state.base.watchtower * 10}м</Text>}
          {Object.values(state.base).every(v => v === 0) && (
            <Text style={styles.buffEmpty}>Постройте здания для получения бонусов</Text>
          )}
        </View>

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
  goldChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(200,168,75,0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(200,168,75,0.25)' },
  goldText: { color: '#C8A84B', fontWeight: '800', fontSize: 14 },
  baseBg: { height: 160, justifyContent: 'flex-end' },
  baseBgOverlay: { flex: 1, backgroundColor: 'rgba(5,5,10,0.55)', justifyContent: 'flex-end', padding: 16 },
  baseStats: { alignItems: 'flex-start' },
  baseStatsTitle: { color: '#888', fontSize: 10, fontWeight: '700', letterSpacing: 3, marginBottom: 2 },
  baseStatsValue: { color: '#C8A84B', fontSize: 42, fontWeight: '900' },
  baseStatsLabel: { color: '#666', fontSize: 11, letterSpacing: 1 },
  scroll: { flex: 1 },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 10 },
  buildingCard: { marginHorizontal: 16, marginBottom: 10, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E1E28', padding: 14, flexDirection: 'row', alignItems: 'center' },
  buildingLeft: { flex: 1, flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  buildingIcon: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#1E1E28', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#2A2A34' },
  buildingIconActive: { borderColor: 'rgba(200,168,75,0.4)', backgroundColor: 'rgba(200,168,75,0.08)' },
  buildingInfo: { flex: 1 },
  buildingNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  buildingName: { color: '#E8E0D0', fontSize: 14, fontWeight: '700' },
  levelPills: { flexDirection: 'row', gap: 3 },
  levelPill: { width: 10, height: 4, borderRadius: 2, backgroundColor: '#222' },
  levelPillActive: { backgroundColor: '#C8A84B' },
  buildingDesc: { color: '#555', fontSize: 11, marginBottom: 4 },
  buildingBonus: { color: '#22CC55', fontSize: 11 },
  buildingRight: { marginLeft: 12 },
  costBadge: { backgroundColor: 'rgba(200,168,75,0.1)', borderRadius: 4, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: '#C8A84B', alignItems: 'center' },
  costBadgeDisabled: { borderColor: '#333', backgroundColor: 'transparent' },
  costText: { color: '#C8A84B', fontSize: 10, fontWeight: '800', textAlign: 'center' },
  costTextDisabled: { color: '#444' },
  maxedBadge: { backgroundColor: 'rgba(34,204,85,0.1)', borderRadius: 4, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: '#22CC55' },
  maxedText: { color: '#22CC55', fontSize: 10, fontWeight: '800' },
  buffsCard: { marginHorizontal: 16, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E1E28', padding: 16, gap: 8 },
  buffLine: { color: '#888', fontSize: 13 },
  buffEmpty: { color: '#444', fontSize: 13, textAlign: 'center', paddingVertical: 8 },
});
