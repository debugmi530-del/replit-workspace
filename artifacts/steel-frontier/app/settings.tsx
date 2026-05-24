import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StatusBar, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useGame } from '@/context/GameContext';

export default function SettingsScreen() {
  const { state, dispatch, saveGame } = useGame();

  const update = (settings: any) => dispatch({ type: 'UPDATE_SETTINGS', settings });

  const resetGame = () => {
    Alert.alert(
      'СБРОС ДАННЫХ',
      'Весь прогресс будет удалён! Это действие нельзя отменить.',
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'СБРОСИТЬ', style: 'destructive', onPress: () => { dispatch({ type: 'RESET' }); router.replace('/'); } },
      ]
    );
  };

  const QUALITY_OPTIONS: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
  const QUALITY_LABELS = { low: 'НИЗКОЕ', medium: 'СРЕДНЕЕ', high: 'ВЫСОКОЕ' };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>НАСТРОЙКИ</Text>
        <TouchableOpacity onPress={saveGame} style={styles.saveBtn}>
          <Feather name="save" size={16} color="#22CC55" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Audio */}
        <Text style={styles.sectionTitle}>АУДИО</Text>
        <View style={styles.card}>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Музыка</Text>
            <View style={styles.sliderBar}>
              <View style={[styles.sliderFill, { width: `${state.musicVolume * 100}%` }]} />
            </View>
            <Text style={styles.sliderVal}>{Math.round(state.musicVolume * 100)}%</Text>
          </View>
          <View style={styles.sliderBtns}>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => update({ musicVolume: Math.max(0, state.musicVolume - 0.1) })}>
              <Feather name="minus" size={14} color="#888" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => update({ musicVolume: Math.min(1, state.musicVolume + 0.1) })}>
              <Feather name="plus" size={14} color="#888" />
            </TouchableOpacity>
          </View>

          <View style={[styles.sliderRow, { marginTop: 16 }]}>
            <Text style={styles.sliderLabel}>Звуки</Text>
            <View style={styles.sliderBar}>
              <View style={[styles.sliderFill, { width: `${state.sfxVolume * 100}%` }]} />
            </View>
            <Text style={styles.sliderVal}>{Math.round(state.sfxVolume * 100)}%</Text>
          </View>
          <View style={styles.sliderBtns}>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => update({ sfxVolume: Math.max(0, state.sfxVolume - 0.1) })}>
              <Feather name="minus" size={14} color="#888" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => update({ sfxVolume: Math.min(1, state.sfxVolume + 0.1) })}>
              <Feather name="plus" size={14} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Controls */}
        <Text style={styles.sectionTitle}>УПРАВЛЕНИЕ</Text>
        <View style={styles.card}>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Чувствительность</Text>
            <View style={styles.sliderBar}>
              <View style={[styles.sliderFill, { width: `${state.sensitivity * 50}%` }]} />
            </View>
            <Text style={styles.sliderVal}>{state.sensitivity.toFixed(1)}x</Text>
          </View>
          <View style={styles.sliderBtns}>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => update({ sensitivity: Math.max(0.5, state.sensitivity - 0.1) })}>
              <Feather name="minus" size={14} color="#888" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => update({ sensitivity: Math.min(2.0, state.sensitivity + 0.1) })}>
              <Feather name="plus" size={14} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Graphics */}
        <Text style={styles.sectionTitle}>ГРАФИКА</Text>
        <View style={styles.card}>
          <Text style={styles.optLabel}>Качество графики</Text>
          <View style={styles.qualityRow}>
            {QUALITY_OPTIONS.map(q => (
              <TouchableOpacity
                key={q}
                style={[styles.qualityChip, state.quality === q && styles.qualityChipActive]}
                onPress={() => update({ quality: q })}
              >
                <Text style={[styles.qualityText, state.quality === q && styles.qualityTextActive]}>
                  {QUALITY_LABELS[q]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.qualityNote}>
            {state.quality === 'low' ? '⚡ Максимальная скорость на слабых устройствах' :
             state.quality === 'medium' ? '⚖️ Баланс качества и производительности' :
             '✨ Максимальное качество графики'}
          </Text>
        </View>

        {/* Account */}
        <Text style={styles.sectionTitle}>ДАННЫЕ</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Уровень персонажа</Text>
            <Text style={styles.infoVal}>{state.level}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Всего убийств</Text>
            <Text style={styles.infoVal}>{state.totalKills}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Золото</Text>
            <Text style={styles.infoVal}>{state.gold}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Рекорд</Text>
            <Text style={styles.infoVal}>{state.highScore}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.resetBtn} onPress={resetGame}>
          <Feather name="alert-triangle" size={16} color="#CC2222" />
          <Text style={styles.resetBtnText}>СБРОСИТЬ ВСЕ ДАННЫЕ</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Стальной Рубеж v1.0.0 • 2047</Text>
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
  saveBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 10 },
  card: { marginHorizontal: 16, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#1E1E28', padding: 16, marginBottom: 4 },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sliderLabel: { color: '#888', fontSize: 12, width: 110 },
  sliderBar: { flex: 1, height: 6, backgroundColor: '#1E1E28', borderRadius: 3, overflow: 'hidden' },
  sliderFill: { height: '100%', backgroundColor: '#C8A84B', borderRadius: 3 },
  sliderVal: { color: '#C8A84B', fontSize: 12, fontWeight: '700', width: 36, textAlign: 'right' },
  sliderBtns: { flexDirection: 'row', gap: 8, marginTop: 8, justifyContent: 'flex-end' },
  sliderBtn: { width: 32, height: 32, borderRadius: 4, backgroundColor: '#1E1E28', borderWidth: 1, borderColor: '#2A2A34', justifyContent: 'center', alignItems: 'center' },
  optLabel: { color: '#888', fontSize: 12, marginBottom: 10 },
  qualityRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  qualityChip: { flex: 1, paddingVertical: 8, borderRadius: 4, borderWidth: 1, borderColor: '#2A2A34', alignItems: 'center', backgroundColor: '#1A1A20' },
  qualityChipActive: { borderColor: '#C8A84B', backgroundColor: 'rgba(200,168,75,0.1)' },
  qualityText: { color: '#555', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  qualityTextActive: { color: '#C8A84B' },
  qualityNote: { color: '#444', fontSize: 11 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#1A1A24' },
  infoLabel: { color: '#666', fontSize: 13 },
  infoVal: { color: '#C8A84B', fontSize: 13, fontWeight: '700' },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginHorizontal: 16, marginTop: 20, paddingVertical: 14, borderRadius: 6, borderWidth: 1.5, borderColor: '#CC2222', backgroundColor: 'rgba(204,34,34,0.08)' },
  resetBtnText: { color: '#CC2222', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  version: { color: '#222', fontSize: 11, textAlign: 'center', marginTop: 16, letterSpacing: 1 },
});
