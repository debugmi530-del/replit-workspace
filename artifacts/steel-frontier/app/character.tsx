import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PERKS, PerkId } from '@/constants/gameData';
import { useGame, xpForLevel } from '@/context/GameContext';

const OUTFITS = ['Стандартный', 'Тактический', 'Стелс', 'Тяжёлый'];
const HELMETS = ['Берет', 'Тактический шлем', 'Балаклава', 'Противогаз'];
const SKIN_NAMES = ['Светлый', 'Средний', 'Смуглый', 'Тёмный'];
const SKIN_COLORS = ['#F5D5A8', '#C68642', '#8B6349', '#5C3A1E'];

export default function CharacterScreen() {
  const { state, dispatch } = useGame();

  const upgradeStat = (stat: PerkId) => {
    if (state.skillPoints <= 0) {
      Alert.alert('Нет очков навыков', 'Повышайте уровень, чтобы получить очки');
      return;
    }
    if (state.stats[stat] >= 5) {
      Alert.alert('Максимум', 'Навык уже на максимальном уровне');
      return;
    }
    dispatch({ type: 'UPGRADE_STAT', stat });
  };

  const changeSkinTone = (val: number) => dispatch({ type: 'UPDATE_SETTINGS', settings: { appearance: { ...state.appearance, skinTone: val } } });
  const changeOutfit = (val: number) => dispatch({ type: 'UPDATE_SETTINGS', settings: { appearance: { ...state.appearance, outfit: val } } });
  const changeHelmet = (val: number) => dispatch({ type: 'UPDATE_SETTINGS', settings: { appearance: { ...state.appearance, helmetType: val } } });

  const xpNeeded = xpForLevel(state.level);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ПЕРСОНАЖ</Text>
        {state.skillPoints > 0 && (
          <View style={styles.spBadge}>
            <Text style={styles.spText}>+{state.skillPoints} ОН</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: SKIN_COLORS[state.appearance.skinTone] }]}>
            <Feather name="user" size={36} color="rgba(255,255,255,0.6)" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileLevel}>УРОВЕНЬ {state.level}</Text>
            <View style={styles.xpBar}>
              <View style={[styles.xpFill, { width: `${(state.xp / xpNeeded) * 100}%` }]} />
            </View>
            <Text style={styles.xpLabel}>{state.xp} / {xpNeeded} XP до следующего уровня</Text>
            <View style={styles.profileStats}>
              <View style={styles.pStat}><Text style={styles.pStatVal}>{state.totalKills}</Text><Text style={styles.pStatLabel}>УБИЙСТВ</Text></View>
              <View style={styles.pStat}><Text style={styles.pStatVal}>{state.totalDeaths}</Text><Text style={styles.pStatLabel}>СМЕРТЕЙ</Text></View>
              <View style={styles.pStat}><Text style={styles.pStatVal}>{state.headshotKills}</Text><Text style={styles.pStatLabel}>ХЕДШОТЫ</Text></View>
            </View>
          </View>
        </View>

        {/* Skills */}
        <Text style={styles.sectionTitle}>НАВЫКИ {state.skillPoints > 0 ? `• ${state.skillPoints} ОЧКОВ` : ''}</Text>
        {(Object.keys(PERKS) as PerkId[]).map(perkId => {
          const perk = PERKS[perkId];
          const level = state.stats[perkId];
          return (
            <View key={perkId} style={styles.perkCard}>
              <View style={styles.perkHeader}>
                <View>
                  <Text style={styles.perkName}>{perk.name}</Text>
                  <Text style={styles.perkDesc}>{perk.description}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.upgradeBtn, (level >= 5 || state.skillPoints <= 0) && styles.upgradeBtnDisabled]}
                  onPress={() => upgradeStat(perkId)}
                  disabled={level >= 5}
                >
                  <Feather name="arrow-up" size={14} color={level >= 5 ? '#333' : '#C8A84B'} />
                </TouchableOpacity>
              </View>
              <View style={styles.perkLevels}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <View key={i} style={[styles.perkDot, i < level && styles.perkDotActive]} />
                ))}
              </View>
              {level > 0 && (
                <Text style={styles.perkBonus}>✓ {perk.bonuses[level - 1]}</Text>
              )}
              {level < 5 && (
                <Text style={styles.perkNext}>Следующий: {perk.bonuses[level]}</Text>
              )}
            </View>
          );
        })}

        {/* Appearance */}
        <Text style={styles.sectionTitle}>ВНЕШНОСТЬ</Text>
        <View style={styles.appearCard}>
          <Text style={styles.appearLabel}>Цвет кожи</Text>
          <View style={styles.colorRow}>
            {SKIN_COLORS.map((color, i) => (
              <TouchableOpacity key={i} style={[styles.colorDot, { backgroundColor: color }, state.appearance.skinTone === i && styles.colorDotSelected]} onPress={() => changeSkinTone(i)} />
            ))}
          </View>

          <Text style={styles.appearLabel}>Снаряжение</Text>
          <View style={styles.optionRow}>
            {OUTFITS.map((o, i) => (
              <TouchableOpacity key={i} style={[styles.optionChip, state.appearance.outfit === i && styles.optionChipActive]} onPress={() => changeOutfit(i)}>
                <Text style={[styles.optionChipText, state.appearance.outfit === i && styles.optionChipTextActive]}>{o}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.appearLabel}>Головной убор</Text>
          <View style={styles.optionRow}>
            {HELMETS.map((h, i) => (
              <TouchableOpacity key={i} style={[styles.optionChip, state.appearance.helmetType === i && styles.optionChipActive]} onPress={() => changeHelmet(i)}>
                <Text style={[styles.optionChipText, state.appearance.helmetType === i && styles.optionChipTextActive]}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
  spBadge: { backgroundColor: 'rgba(200,168,75,0.15)', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: '#C8A84B' },
  spText: { color: '#C8A84B', fontSize: 11, fontWeight: '800' },
  profileCard: { margin: 16, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#222', padding: 16, flexDirection: 'row', gap: 14 },
  avatar: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#C8A84B' },
  profileInfo: { flex: 1 },
  profileLevel: { color: '#C8A84B', fontSize: 14, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  xpBar: { height: 5, backgroundColor: '#1E1E28', borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  xpFill: { height: '100%', backgroundColor: '#C8A84B', borderRadius: 3 },
  xpLabel: { color: '#555', fontSize: 10, marginBottom: 12 },
  profileStats: { flexDirection: 'row', gap: 16 },
  pStat: { alignItems: 'center' },
  pStatVal: { color: '#E8E0D0', fontSize: 16, fontWeight: '800' },
  pStatLabel: { color: '#555', fontSize: 8, fontWeight: '600', letterSpacing: 1 },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 10 },
  perkCard: { marginHorizontal: 16, marginBottom: 10, backgroundColor: '#141418', borderRadius: 6, borderWidth: 1, borderColor: '#1E1E28', padding: 14 },
  perkHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  perkName: { color: '#E8E0D0', fontSize: 14, fontWeight: '800', marginBottom: 2 },
  perkDesc: { color: '#555', fontSize: 11 },
  upgradeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(200,168,75,0.1)', borderWidth: 1.5, borderColor: '#C8A84B', justifyContent: 'center', alignItems: 'center' },
  upgradeBtnDisabled: { borderColor: '#222', backgroundColor: 'transparent' },
  perkLevels: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  perkDot: { flex: 1, height: 4, backgroundColor: '#222', borderRadius: 2 },
  perkDotActive: { backgroundColor: '#C8A84B' },
  perkBonus: { color: '#22CC55', fontSize: 11, marginBottom: 2 },
  perkNext: { color: '#444', fontSize: 10 },
  appearCard: { marginHorizontal: 16, marginBottom: 16, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E1E28', padding: 16, gap: 12 },
  appearLabel: { color: '#888', fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: -4 },
  colorRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  colorDot: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  colorDotSelected: { borderColor: '#C8A84B' },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  optionChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 4, backgroundColor: '#1E1E28', borderWidth: 1, borderColor: '#2A2A34' },
  optionChipActive: { borderColor: '#C8A84B', backgroundColor: 'rgba(200,168,75,0.1)' },
  optionChipText: { color: '#666', fontSize: 11, fontWeight: '600' },
  optionChipTextActive: { color: '#C8A84B' },
});
