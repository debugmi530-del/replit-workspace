import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ATTACHMENTS, WEAPONS, WeaponId } from '@/constants/gameData';
import { useGame } from '@/context/GameContext';

export default function ArmoryScreen() {
  const { state, dispatch } = useGame();
  const [selected, setSelected] = useState<WeaponId>(state.currentWeapon);

  const weapon = WEAPONS[selected];
  const ownedAttachments = state.weaponAttachments[selected] ?? [];

  const buyWeapon = (id: WeaponId) => {
    const w = WEAPONS[id];
    if (state.gold < w.unlockCost) {
      Alert.alert('Недостаточно золота', `Нужно: ${w.unlockCost} | У вас: ${state.gold}`);
      return;
    }
    dispatch({ type: 'SPEND_GOLD', amount: w.unlockCost });
    dispatch({ type: 'UNLOCK_WEAPON', weapon: id });
    Alert.alert('Оружие получено!', `${w.name} добавлено в арсенал`);
  };

  const equipWeapon = (id: WeaponId) => {
    dispatch({ type: 'EQUIP_WEAPON', weapon: id });
    Alert.alert('Оружие выбрано', WEAPONS[id].name);
  };

  const buyAttachment = (attId: string) => {
    const att = ATTACHMENTS.find(a => a.id === attId);
    if (!att) return;
    if (state.gold < att.cost) {
      Alert.alert('Недостаточно золота', `Нужно: ${att.cost}`);
      return;
    }
    if (ownedAttachments.includes(attId)) {
      Alert.alert('Уже куплено', 'Этот модуль уже установлен');
      return;
    }
    dispatch({ type: 'SPEND_GOLD', amount: att.cost });
    dispatch({ type: 'ADD_ATTACHMENT', weapon: selected, attachmentId: attId });
    Alert.alert('Модуль установлен!', att.name);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#C8A84B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ОРУЖЕЙНАЯ</Text>
        <View style={styles.goldChip}>
          <Feather name="star" size={12} color="#C8A84B" />
          <Text style={styles.goldText}>{state.gold}</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Weapon selector */}
        <Text style={styles.sectionTitle}>АРСЕНАЛ</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weaponScroll}>
          {(Object.keys(WEAPONS) as WeaponId[]).map(wid => {
            const w = WEAPONS[wid];
            const owned = state.ownedWeapons.includes(wid);
            const isSelected = selected === wid;
            const isEquipped = state.currentWeapon === wid;
            return (
              <TouchableOpacity
                key={wid}
                style={[styles.weaponCard, isSelected && styles.weaponCardSelected, isEquipped && styles.weaponCardEquipped]}
                onPress={() => setSelected(wid)}
              >
                <View style={[styles.weaponDot, { backgroundColor: w.color }]} />
                <Text style={[styles.weaponCardName, !owned && styles.weaponLocked]}>{w.name}</Text>
                {isEquipped && <Text style={styles.equippedBadge}>АКТИВНО</Text>}
                {!owned && <Text style={styles.lockBadge}>{w.unlockCost}⭐</Text>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Selected weapon detail */}
        {weapon && (
          <View style={styles.weaponDetail}>
            <View style={[styles.weaponColorBar, { backgroundColor: weapon.color }]} />
            <Text style={styles.weaponName}>{weapon.name}</Text>
            <Text style={styles.weaponDesc}>{weapon.description}</Text>

            {/* Stats */}
            <View style={styles.statsGrid}>
              {[
                { label: 'УРОН', value: weapon.damage, max: 300 },
                { label: 'СКОРОСТЬ', value: weapon.fireRate * 100 / 20, max: 100 },
                { label: 'ТОЧНОСТЬ', value: weapon.accuracy * 100, max: 100 },
                { label: 'ДАЛЬНОСТЬ', value: weapon.range * 2, max: 100 },
              ].map(stat => (
                <View key={stat.label} style={styles.statRow}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <View style={styles.statBarBg}>
                    <View style={[styles.statBarFill, { width: `${Math.min(100, stat.value / stat.max * 100)}%` }]} />
                  </View>
                  <Text style={styles.statVal}>{Math.round(stat.value)}</Text>
                </View>
              ))}
            </View>

            {/* Actions */}
            <View style={styles.actionRow}>
              {!state.ownedWeapons.includes(selected) ? (
                <TouchableOpacity style={styles.buyBtn} onPress={() => buyWeapon(selected)}>
                  <Text style={styles.buyBtnText}>КУПИТЬ • {weapon.unlockCost}⭐</Text>
                </TouchableOpacity>
              ) : state.currentWeapon !== selected ? (
                <TouchableOpacity style={styles.equipBtn} onPress={() => equipWeapon(selected)}>
                  <Text style={styles.equipBtnText}>ЭКИПИРОВАТЬ</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.equippedInfo}>
                  <Feather name="check-circle" size={16} color="#22CC55" />
                  <Text style={styles.equippedInfoText}>АКТИВНОЕ ОРУЖИЕ</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Attachments */}
        {state.ownedWeapons.includes(selected) && (
          <>
            <Text style={styles.sectionTitle}>МОДУЛИ</Text>
            {ATTACHMENTS.map(att => {
              const installed = ownedAttachments.includes(att.id);
              return (
                <TouchableOpacity
                  key={att.id}
                  style={[styles.attCard, installed && styles.attCardInstalled]}
                  onPress={() => buyAttachment(att.id)}
                  disabled={installed}
                >
                  <View style={styles.attLeft}>
                    <Feather name="settings" size={14} color={installed ? '#22CC55' : '#C8A84B'} />
                    <View>
                      <Text style={styles.attName}>{att.name}</Text>
                      <Text style={styles.attDesc}>{att.description}</Text>
                    </View>
                  </View>
                  {installed ? (
                    <Feather name="check" size={16} color="#22CC55" />
                  ) : (
                    <Text style={styles.attCost}>{att.cost}⭐</Text>
                  )}
                </TouchableOpacity>
              );
            })}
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
  goldChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(200,168,75,0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(200,168,75,0.25)' },
  goldText: { color: '#C8A84B', fontWeight: '800', fontSize: 14 },
  scroll: { flex: 1 },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 10 },
  weaponScroll: { paddingLeft: 16, marginBottom: 4 },
  weaponCard: { width: 120, marginRight: 8, backgroundColor: '#141418', borderRadius: 6, borderWidth: 1.5, borderColor: '#222', padding: 10 },
  weaponCardSelected: { borderColor: '#C8A84B' },
  weaponCardEquipped: { backgroundColor: 'rgba(200,168,75,0.08)' },
  weaponDot: { width: 28, height: 28, borderRadius: 14, marginBottom: 8 },
  weaponCardName: { color: '#CCC', fontSize: 11, fontWeight: '700' },
  weaponLocked: { color: '#555' },
  equippedBadge: { color: '#22CC55', fontSize: 9, fontWeight: '700', marginTop: 4, letterSpacing: 1 },
  lockBadge: { color: '#C8A84B', fontSize: 9, fontWeight: '700', marginTop: 4 },
  weaponDetail: { margin: 16, backgroundColor: '#141418', borderRadius: 8, borderWidth: 1, borderColor: '#222', padding: 16, overflow: 'hidden' },
  weaponColorBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  weaponName: { color: '#E8E0D0', fontSize: 18, fontWeight: '800', marginBottom: 6 },
  weaponDesc: { color: '#666', fontSize: 12, marginBottom: 16, lineHeight: 18 },
  statsGrid: { gap: 10, marginBottom: 16 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statLabel: { color: '#888', fontSize: 10, fontWeight: '700', letterSpacing: 1, width: 72 },
  statBarBg: { flex: 1, height: 5, backgroundColor: '#1E1E28', borderRadius: 3, overflow: 'hidden' },
  statBarFill: { height: '100%', backgroundColor: '#C8A84B', borderRadius: 3 },
  statVal: { color: '#C8A84B', fontSize: 11, fontWeight: '700', width: 28, textAlign: 'right' },
  actionRow: { marginTop: 4 },
  buyBtn: { backgroundColor: '#1A1508', borderWidth: 1.5, borderColor: '#C8A84B', borderRadius: 4, paddingVertical: 12, alignItems: 'center' },
  buyBtnText: { color: '#C8A84B', fontWeight: '800', fontSize: 13, letterSpacing: 1 },
  equipBtn: { backgroundColor: '#0D1A0D', borderWidth: 1.5, borderColor: '#22CC55', borderRadius: 4, paddingVertical: 12, alignItems: 'center' },
  equipBtnText: { color: '#22CC55', fontWeight: '800', fontSize: 13, letterSpacing: 1 },
  equippedInfo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 },
  equippedInfoText: { color: '#22CC55', fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  attCard: { marginHorizontal: 16, marginBottom: 8, backgroundColor: '#141418', borderRadius: 6, borderWidth: 1, borderColor: '#222', padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  attCardInstalled: { borderColor: 'rgba(34,204,85,0.3)', backgroundColor: 'rgba(34,204,85,0.04)' },
  attLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  attName: { color: '#CCC', fontSize: 13, fontWeight: '700', marginBottom: 2 },
  attDesc: { color: '#555', fontSize: 11 },
  attCost: { color: '#C8A84B', fontSize: 12, fontWeight: '700' },
});
