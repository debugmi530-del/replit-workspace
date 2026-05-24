import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useGame } from '@/context/GameContext';

const COMPANION_ABILITIES = [
  { level: 1, name: 'Базовая атака', desc: 'Атакует ближних врагов' },
  { level: 2, name: 'Предупреждение', desc: 'Предупреждает о врагах в 10м' },
  { level: 3, name: 'Защита', desc: 'Блокирует 15% получаемого урона' },
  { level: 4, name: 'Поиск лута', desc: 'Находит дополнительный лут' },
  { level: 5, name: 'Боевой рывок', desc: 'Атакует несколько врагов' },
  { level: 7, name: 'Регенерация', desc: 'Восстанавливает здоровье игрока' },
  { level: 10, name: 'Элитный статус', desc: 'Максимальная эффективность' },
];

const XP_PER_LEVEL = 500;

export default function CompanionScreen() {
  const { state, dispatch } = useGame();
  const { companion } = state;

  const upgradeCompanion = () => {
    const cost = companion.level * 200;
    if (state.gold < cost) {
      Alert.alert('Недостаточно золота', `Нужно ${cost} золота для прокачки`);
      return;
    }
    if (companion.level >= 10) {
      Alert.alert('Максимум', 'Компаньон на максимальном уровне!');
      return;
    }
    dispatch({ type: 'SPEND_GOLD', amount: cost });
    dispatch({ type: 'UPGRADE_COMPANION' });
    Alert.alert('Прокачан!', `${companion.name} достиг ${companion.level + 1} уровня!`);
  };

  const hpPct = companion.health / companion.maxHealth;
  const abilities = COMPANION_ABILITIES.filter(a => a.level <= companion.level);
  const nextAbility = COMPANION_ABILITIES.find(a => a.level > companion.level);
  const upgradeCost = companion.level * 200;

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>КОМПАНЬОН</Text>
        <View style={styles.goldChip}>
          <Feather name="star" size={12} color="#C8A84B" />
          <Text style={styles.goldText}>{state.gold}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Companion portrait */}
        <View style={styles.portraitSection}>
          <View style={styles.portraitFrame}>
            <Image source={require('@/assets/images/companion_dog.png')} style={styles.dogImage} resizeMode="cover" />
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>{companion.level}</Text>
            </View>
          </View>
          <Text style={styles.companionName}>{companion.name}</Text>
          <Text style={styles.companionSubtitle}>Боевой пёс • Уровень {companion.level}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Feather name="heart" size={14} color="#CC2222" />
            <Text style={styles.statLabel}>Здоровье</Text>
            <View style={styles.statBar}>
              <View style={[styles.statFill, { width: `${hpPct * 100}%`, backgroundColor: '#CC2222' }]} />
            </View>
            <Text style={styles.statVal}>{companion.health}/{companion.maxHealth}</Text>
          </View>
          <View style={styles.statRow}>
            <Feather name="zap" size={14} color="#FF8800" />
            <Text style={styles.statLabel}>Атака</Text>
            <View style={styles.statBar}>
              <View style={[styles.statFill, { width: `${(companion.damage / 100) * 100}%`, backgroundColor: '#FF8800' }]} />
            </View>
            <Text style={styles.statVal}>{companion.damage}</Text>
          </View>
        </View>

        {/* Upgrade button */}
        <View style={styles.upgradeSection}>
          <TouchableOpacity
            style={[styles.upgradeBtn, companion.level >= 10 && styles.upgradeBtnDisabled]}
            onPress={upgradeCompanion}
            disabled={companion.level >= 10}
          >
            <Feather name="arrow-up-circle" size={18} color={companion.level >= 10 ? '#333' : '#C8A84B'} />
            <Text style={[styles.upgradeBtnText, companion.level >= 10 && styles.upgradeBtnTextDisabled]}>
              {companion.level >= 10 ? 'МАКСИМАЛЬНЫЙ УРОВЕНЬ' : `ПРОКАЧАТЬ • ${upgradeCost} ⭐`}
            </Text>
          </TouchableOpacity>
          {nextAbility && (
            <Text style={styles.nextAbility}>Следующая способность (ур. {nextAbility.level}): {nextAbility.name}</Text>
          )}
        </View>

        {/* Abilities */}
        <Text style={styles.sectionTitle}>СПОСОБНОСТИ</Text>
        {abilities.map(ab => (
          <View key={ab.level} style={styles.abilityCard}>
            <View style={styles.abilityIcon}>
              <Feather name="star" size={14} color="#C8A84B" />
            </View>
            <View>
              <Text style={styles.abilityName}>{ab.name}</Text>
              <Text style={styles.abilityDesc}>{ab.desc}</Text>
            </View>
          </View>
        ))}
        {abilities.length === 0 && (
          <Text style={styles.noAbilities}>Прокачайте компаньона для получения способностей</Text>
        )}

        {/* Locked abilities */}
        {COMPANION_ABILITIES.filter(a => a.level > companion.level).map(ab => (
          <View key={ab.level} style={[styles.abilityCard, styles.abilityLocked]}>
            <View style={[styles.abilityIcon, { backgroundColor: '#111' }]}>
              <Feather name="lock" size={14} color="#333" />
            </View>
            <View>
              <Text style={[styles.abilityName, { color: '#333' }]}>{ab.name}</Text>
              <Text style={[styles.abilityDesc, { color: '#222' }]}>Разблокируется на ур. {ab.level}</Text>
            </View>
          </View>
        ))}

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
  portraitSection: { alignItems: 'center', paddingVertical: 28 },
  portraitFrame: { width: 140, height: 140, borderRadius: 70, overflow: 'hidden', borderWidth: 3, borderColor: '#C8A84B', marginBottom: 14, position: 'relative' },
  dogImage: { width: '100%', height: '100%' },
  levelBadge: { position: 'absolute', bottom: 6, right: 6, width: 28, height: 28, borderRadius: 14, backgroundColor: '#C8A84B', justifyContent: 'center', alignItems: 'center' },
  levelBadgeText: { color: '#0A0A0C', fontSize: 13, fontWeight: '900' },
  companionName: { color: '#E8E0D0', fontSize: 24, fontWeight: '800', marginBottom: 4 },
  companionSubtitle: { color: '#666', fontSize: 13 },
  statsCard: { marginHorizontal: 16, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E1E28', padding: 16, gap: 12 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statLabel: { color: '#888', fontSize: 12, width: 65 },
  statBar: { flex: 1, height: 6, backgroundColor: '#1E1E28', borderRadius: 3, overflow: 'hidden' },
  statFill: { height: '100%', borderRadius: 3 },
  statVal: { color: '#AAA', fontSize: 12, fontWeight: '700', width: 50, textAlign: 'right' },
  upgradeSection: { margin: 16 },
  upgradeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: 'rgba(200,168,75,0.1)', borderWidth: 1.5, borderColor: '#C8A84B', borderRadius: 8, paddingVertical: 14 },
  upgradeBtnDisabled: { borderColor: '#333', backgroundColor: 'transparent' },
  upgradeBtnText: { color: '#C8A84B', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  upgradeBtnTextDisabled: { color: '#333' },
  nextAbility: { color: '#555', fontSize: 11, textAlign: 'center', marginTop: 8 },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  abilityCard: { marginHorizontal: 16, marginBottom: 8, backgroundColor: '#141418', borderRadius: 6, borderWidth: 1, borderColor: 'rgba(200,168,75,0.2)', padding: 12, flexDirection: 'row', gap: 12, alignItems: 'center' },
  abilityLocked: { borderColor: '#111', backgroundColor: '#0D0D10' },
  abilityIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(200,168,75,0.1)', justifyContent: 'center', alignItems: 'center' },
  abilityName: { color: '#C8A84B', fontSize: 13, fontWeight: '700', marginBottom: 2 },
  abilityDesc: { color: '#666', fontSize: 11 },
  noAbilities: { color: '#333', fontSize: 13, textAlign: 'center', padding: 24 },
});
