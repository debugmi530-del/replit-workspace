import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { ACHIEVEMENTS } from '@/constants/gameData';
import { useGame } from '@/context/GameContext';

export default function AchievementsScreen() {
  const { state } = useGame();
  const unlocked = state.achievements;
  const pct = Math.round((unlocked.length / ACHIEVEMENTS.length) * 100);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ДОСТИЖЕНИЯ</Text>
        <Text style={styles.progress}>{unlocked.length}/{ACHIEVEMENTS.length}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.progressLabel}>{pct}% выполнено</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>ВСЕ ДОСТИЖЕНИЯ</Text>
        {ACHIEVEMENTS.map(ach => {
          const isUnlocked = unlocked.includes(ach.id);
          return (
            <View key={ach.id} style={[styles.achCard, isUnlocked && styles.achCardUnlocked]}>
              <View style={[styles.achIcon, isUnlocked && styles.achIconUnlocked]}>
                <Feather name={ach.icon as any} size={20} color={isUnlocked ? '#C8A84B' : '#2A2A34'} />
              </View>
              <View style={styles.achInfo}>
                <Text style={[styles.achTitle, !isUnlocked && styles.achTitleLocked]}>{ach.title}</Text>
                <Text style={styles.achDesc}>{ach.description}</Text>
              </View>
              {isUnlocked && (
                <View style={styles.checkBadge}>
                  <Feather name="check" size={14} color="#C8A84B" />
                </View>
              )}
            </View>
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
  progress: { color: '#666', fontSize: 13, fontWeight: '700' },
  progressSection: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: '#1A1A24', gap: 6 },
  progressBar: { height: 6, backgroundColor: '#1E1E28', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#C8A84B', borderRadius: 3 },
  progressLabel: { color: '#555', fontSize: 11 },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  achCard: { marginHorizontal: 16, marginBottom: 8, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1A1A24', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  achCardUnlocked: { borderColor: 'rgba(200,168,75,0.25)', backgroundColor: 'rgba(200,168,75,0.04)' },
  achIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#111', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#1E1E28' },
  achIconUnlocked: { borderColor: 'rgba(200,168,75,0.4)', backgroundColor: 'rgba(200,168,75,0.08)' },
  achInfo: { flex: 1 },
  achTitle: { color: '#E8E0D0', fontSize: 14, fontWeight: '700', marginBottom: 3 },
  achTitleLocked: { color: '#333' },
  achDesc: { color: '#555', fontSize: 11 },
  checkBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(200,168,75,0.1)', borderWidth: 1, borderColor: '#C8A84B', justifyContent: 'center', alignItems: 'center' },
});
