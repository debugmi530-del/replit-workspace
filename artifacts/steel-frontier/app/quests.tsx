import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { QUESTS, WEAPONS } from '@/constants/gameData';
import { useGame } from '@/context/GameContext';

export default function QuestsScreen() {
  const { state, dispatch } = useGame();
  const [tab, setTab] = useState<'active' | 'completed'>('active');

  const activeQuests = QUESTS.filter(q => state.activeQuestIds.includes(q.id));
  const completedQuests = QUESTS.filter(q => state.completedQuestIds.includes(q.id));
  const availableQuests = QUESTS.filter(q => !state.activeQuestIds.includes(q.id) && !state.completedQuestIds.includes(q.id));

  const acceptQuest = (questId: string) => {
    dispatch({ type: 'UPDATE_SETTINGS', settings: { activeQuestIds: [...state.activeQuestIds, questId] } });
  };

  const completeQuest = (questId: string) => {
    const quest = QUESTS.find(q => q.id === questId);
    if (!quest) return;
    dispatch({ type: 'COMPLETE_QUEST', questId });
    dispatch({ type: 'ADD_XP', amount: quest.reward.xp });
    dispatch({ type: 'ADD_GOLD', amount: quest.reward.gold });
    if (quest.reward.weapon) dispatch({ type: 'UNLOCK_WEAPON', weapon: quest.reward.weapon });
  };

  const ZONE_NAMES: Record<string, string> = { factory: 'Завод', metro: 'Метро', forest: 'Лес', bunker: 'Бункер', airport: 'Аэропорт', lab: 'Лаборатория', city: 'Город', boss: 'Цитадель' };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ЗАДАНИЯ</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{activeQuests.length}</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === 'active' && styles.tabActive]} onPress={() => setTab('active')}>
          <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>АКТИВНЫЕ ({activeQuests.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'completed' && styles.tabActive]} onPress={() => setTab('completed')}>
          <Text style={[styles.tabText, tab === 'completed' && styles.tabTextActive]}>ВЫПОЛНЕНЫ ({completedQuests.length})</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {tab === 'active' ? (
          <>
            {activeQuests.length === 0 && (
              <View style={styles.empty}>
                <Feather name="list" size={40} color="#222" />
                <Text style={styles.emptyText}>Нет активных заданий</Text>
              </View>
            )}
            {activeQuests.map(quest => (
              <View key={quest.id} style={styles.questCard}>
                <View style={styles.questHeader}>
                  <View style={styles.zonePill}>
                    <Text style={styles.zonePillText}>{ZONE_NAMES[quest.zone] ?? quest.zone}</Text>
                  </View>
                  <Text style={styles.questTitle}>{quest.title}</Text>
                </View>
                <Text style={styles.questDesc}>{quest.description}</Text>
                <View style={styles.objectives}>
                  {quest.objectives.map((obj, i) => (
                    <View key={i} style={styles.objective}>
                      <View style={styles.objDot} />
                      <Text style={styles.objText}>{obj}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.rewardRow}>
                  <Text style={styles.rewardLabel}>НАГРАДА:</Text>
                  <Text style={styles.rewardItem}>+{quest.reward.xp} XP</Text>
                  <Text style={styles.rewardItem}>+{quest.reward.gold}⭐</Text>
                  {quest.reward.weapon && (
                    <Text style={[styles.rewardItem, { color: '#22CC55' }]}>{WEAPONS[quest.reward.weapon]?.name}</Text>
                  )}
                </View>
                <TouchableOpacity style={styles.completeBtn} onPress={() => completeQuest(quest.id)}>
                  <Text style={styles.completeBtnText}>ПОЛУЧИТЬ НАГРАДУ</Text>
                </TouchableOpacity>
              </View>
            ))}

            {availableQuests.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>ДОСТУПНЫЕ</Text>
                {availableQuests.map(quest => (
                  <View key={quest.id} style={[styles.questCard, styles.questCardAvailable]}>
                    <View style={styles.questHeader}>
                      <View style={styles.zonePill}>
                        <Text style={styles.zonePillText}>{ZONE_NAMES[quest.zone] ?? quest.zone}</Text>
                      </View>
                      <Text style={styles.questTitle}>{quest.title}</Text>
                    </View>
                    <Text style={styles.questDesc}>{quest.description}</Text>
                    <TouchableOpacity style={styles.acceptBtn} onPress={() => acceptQuest(quest.id)}>
                      <Text style={styles.acceptBtnText}>ПРИНЯТЬ ЗАДАНИЕ</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}
          </>
        ) : (
          <>
            {completedQuests.length === 0 && (
              <View style={styles.empty}>
                <Feather name="check-circle" size={40} color="#222" />
                <Text style={styles.emptyText}>Нет выполненных заданий</Text>
              </View>
            )}
            {completedQuests.map(quest => (
              <View key={quest.id} style={[styles.questCard, styles.questCardCompleted]}>
                <View style={styles.questHeader}>
                  <Feather name="check-circle" size={16} color="#22CC55" />
                  <Text style={[styles.questTitle, { color: '#666' }]}>{quest.title}</Text>
                </View>
                <Text style={[styles.questDesc, { color: '#333' }]}>{quest.description}</Text>
              </View>
            ))}
          </>
        )}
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
  countBadge: { backgroundColor: '#CC2222', width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  countText: { color: '#FFF', fontSize: 11, fontWeight: '800' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#1A1A24' },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderColor: '#C8A84B' },
  tabText: { color: '#444', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  tabTextActive: { color: '#C8A84B' },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 10 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { color: '#333', fontSize: 14 },
  questCard: { margin: 16, marginBottom: 4, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E2830', padding: 14 },
  questCardAvailable: { borderColor: '#1E1E28', opacity: 0.7 },
  questCardCompleted: { borderColor: '#111', opacity: 0.5 },
  questHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  zonePill: { backgroundColor: 'rgba(200,168,75,0.1)', borderRadius: 3, paddingHorizontal: 7, paddingVertical: 3, borderWidth: 1, borderColor: 'rgba(200,168,75,0.25)' },
  zonePillText: { color: '#C8A84B', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  questTitle: { color: '#E8E0D0', fontSize: 15, fontWeight: '700', flex: 1 },
  questDesc: { color: '#666', fontSize: 12, marginBottom: 10, lineHeight: 18 },
  objectives: { gap: 5, marginBottom: 12 },
  objective: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  objDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#C8A84B' },
  objText: { color: '#888', fontSize: 12 },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  rewardLabel: { color: '#555', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  rewardItem: { color: '#C8A84B', fontSize: 12, fontWeight: '700' },
  completeBtn: { backgroundColor: 'rgba(200,168,75,0.12)', borderWidth: 1, borderColor: '#C8A84B', borderRadius: 4, paddingVertical: 10, alignItems: 'center' },
  completeBtnText: { color: '#C8A84B', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  acceptBtn: { backgroundColor: '#0D1A0D', borderWidth: 1, borderColor: '#22CC55', borderRadius: 4, paddingVertical: 10, alignItems: 'center', marginTop: 8 },
  acceptBtnText: { color: '#22CC55', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
});
