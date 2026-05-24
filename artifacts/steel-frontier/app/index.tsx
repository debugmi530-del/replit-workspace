import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, ImageBackground, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useGame, xpForLevel } from '@/context/GameContext';

const { width: SW, height: SH } = Dimensions.get('window');

function MenuItem({ label, icon, onPress, badge }: { label: string; icon: string; onPress: () => void; badge?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
    >
      <Animated.View style={[styles.menuItem, { transform: [{ scale }] }]}>
        <View style={styles.menuItemIcon}>
          <Feather name={icon as any} size={16} color="#C8A84B" />
        </View>
        <Text style={styles.menuItemLabel}>{label}</Text>
        {badge && <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View>}
        <Feather name="chevron-right" size={14} color="#444" />
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function MainMenu() {
  const { state, isLoaded } = useGame();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(-40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(titleAnim, { toValue: 0, tension: 60, friction: 12, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>ЗАГРУЗКА...</Text>
      </View>
    );
  }

  const xpNeeded = xpForLevel(state.level);
  const xpPct = state.xp / xpNeeded;

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <ImageBackground source={require('@/assets/images/menu_bg.png')} style={styles.bg} resizeMode="cover">
        <LinearGradient colors={['rgba(0,0,0,0.35)', 'rgba(5,5,10,0.92)', '#050508']} style={styles.gradient}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

            {/* Title */}
            <Animated.View style={[styles.titleBlock, { opacity: fadeAnim, transform: [{ translateY: titleAnim }] }]}>
              <Text style={styles.subtitle}>ТАКТИЧЕСКИЙ ШУТЕР</Text>
              <Text style={styles.title}>СТАЛЬНОЙ{'\n'}РУБЕЖ</Text>
              <View style={styles.titleUnderline} />
            </Animated.View>

            {/* Player card */}
            <Animated.View style={[styles.playerCard, { opacity: fadeAnim }]}>
              <View style={styles.playerCardRow}>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelNum}>{state.level}</Text>
                  <Text style={styles.levelLabel}>УР.</Text>
                </View>
                <View style={styles.playerInfo}>
                  <Text style={styles.playerTitle}>БОЕЦ</Text>
                  <View style={styles.xpBarBg}>
                    <View style={[styles.xpBarFill, { width: `${xpPct * 100}%` }]} />
                  </View>
                  <Text style={styles.xpText}>{state.xp} / {xpNeeded} XP</Text>
                </View>
                <View style={styles.goldBlock}>
                  <Feather name="star" size={12} color="#C8A84B" />
                  <Text style={styles.goldAmount}>{state.gold}</Text>
                </View>
              </View>
              <View style={styles.statsRow}>
                <View style={styles.statChip}><Text style={styles.statChipVal}>{state.totalKills}</Text><Text style={styles.statChipLabel}>УБИЙСТВ</Text></View>
                <View style={styles.statChip}><Text style={styles.statChipVal}>{state.highScore}</Text><Text style={styles.statChipLabel}>РЕКОРД</Text></View>
                <View style={styles.statChip}><Text style={styles.statChipVal}>{state.completedZones.length}/8</Text><Text style={styles.statChipLabel}>ЗОН</Text></View>
                <View style={styles.statChip}><Text style={styles.statChipVal}>{state.achievements.length}</Text><Text style={styles.statChipLabel}>ДОСТИЖ.</Text></View>
              </View>
            </Animated.View>

            {/* Play button */}
            <Animated.View style={{ opacity: fadeAnim }}>
              <TouchableOpacity style={styles.playBtn} onPress={() => router.push('/game')} activeOpacity={0.85}>
                <LinearGradient colors={['#D4B44E', '#C8A84B', '#A88B3A']} style={styles.playBtnGrad}>
                  <Feather name="play-circle" size={22} color="#0A0A0C" />
                  <Text style={styles.playBtnText}>В БОЙ!</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Navigation menu */}
            <Animated.View style={[styles.menuList, { opacity: fadeAnim }]}>
              <MenuItem label="ОРУЖЕЙНАЯ" icon="crosshair" onPress={() => router.push('/armory')} badge={`${state.ownedWeapons.length}/8`} />
              <MenuItem label="ПЕРСОНАЖ" icon="user" onPress={() => router.push('/character')} badge={state.skillPoints > 0 ? `+${state.skillPoints}` : undefined} />
              <MenuItem label="БАЗА" icon="home" onPress={() => router.push('/base')} />
              <MenuItem label="КОМПАНЬОН" icon="heart" onPress={() => router.push('/companion')} />
              <MenuItem label="КАРТА МИРА" icon="map" onPress={() => router.push('/world-map')} />
              <MenuItem label="ЗАДАНИЯ" icon="list" onPress={() => router.push('/quests')} badge={state.activeQuestIds.length > 0 ? String(state.activeQuestIds.length) : undefined} />
              <MenuItem label="ДОСТИЖЕНИЯ" icon="award" onPress={() => router.push('/achievements')} />
              <MenuItem label="НАСТРОЙКИ" icon="settings" onPress={() => router.push('/settings')} />
            </Animated.View>

            {/* Version */}
            <Text style={styles.version}>v1.0.0 • 2047 • СТАЛЬНОЙ РУБЕЖ</Text>
          </ScrollView>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050508' },
  loading: { flex: 1, backgroundColor: '#050508', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#C8A84B', fontSize: 16, fontWeight: '700', letterSpacing: 3 },
  bg: { flex: 1, width: SW, height: SH },
  gradient: { flex: 1 },
  scroll: { paddingBottom: 40 },
  titleBlock: { paddingTop: SH * 0.12, paddingHorizontal: 28, marginBottom: 24 },
  subtitle: { color: '#C8A84B', fontSize: 11, fontWeight: '700', letterSpacing: 5, marginBottom: 8 },
  title: { color: '#FFFFFF', fontSize: 48, fontWeight: '900', letterSpacing: 2, lineHeight: 52, textShadowColor: 'rgba(200,168,75,0.3)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 10 },
  titleUnderline: { width: 60, height: 3, backgroundColor: '#C8A84B', marginTop: 12, borderRadius: 2 },
  playerCard: { marginHorizontal: 20, marginBottom: 20, backgroundColor: 'rgba(14,14,22,0.9)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(200,168,75,0.25)', padding: 14 },
  playerCardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  levelBadge: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(200,168,75,0.12)', borderWidth: 2, borderColor: '#C8A84B', justifyContent: 'center', alignItems: 'center' },
  levelNum: { color: '#C8A84B', fontSize: 20, fontWeight: '900' },
  levelLabel: { color: '#C8A84B', fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  playerInfo: { flex: 1 },
  playerTitle: { color: '#AAA', fontSize: 12, fontWeight: '700', letterSpacing: 2, marginBottom: 6 },
  xpBarBg: { height: 5, backgroundColor: 'rgba(200,168,75,0.15)', borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  xpBarFill: { height: '100%', backgroundColor: '#C8A84B', borderRadius: 3 },
  xpText: { color: '#666', fontSize: 10 },
  goldBlock: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(200,168,75,0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(200,168,75,0.2)' },
  goldAmount: { color: '#C8A84B', fontSize: 15, fontWeight: '800' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statChip: { alignItems: 'center' },
  statChipVal: { color: '#E8E0D0', fontSize: 16, fontWeight: '800' },
  statChipLabel: { color: '#555', fontSize: 8, fontWeight: '600', letterSpacing: 1 },
  playBtn: { marginHorizontal: 20, marginBottom: 16, borderRadius: 8, overflow: 'hidden', elevation: 8, shadowColor: '#C8A84B', shadowOpacity: 0.4, shadowRadius: 12 },
  playBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 10 },
  playBtnText: { color: '#0A0A0C', fontSize: 18, fontWeight: '900', letterSpacing: 3 },
  menuList: { marginHorizontal: 20, gap: 6 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(14,14,22,0.85)', borderRadius: 6, borderWidth: 1, borderColor: 'rgba(40,40,55,0.8)', paddingHorizontal: 14, paddingVertical: 13, gap: 12 },
  menuItemIcon: { width: 32, height: 32, borderRadius: 6, backgroundColor: 'rgba(200,168,75,0.1)', justifyContent: 'center', alignItems: 'center' },
  menuItemLabel: { flex: 1, color: '#C8C0B0', fontSize: 13, fontWeight: '700', letterSpacing: 1.2 },
  badge: { backgroundColor: 'rgba(200,168,75,0.2)', borderRadius: 3, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(200,168,75,0.4)' },
  badgeText: { color: '#C8A84B', fontSize: 10, fontWeight: '700' },
  version: { color: '#333', fontSize: 10, textAlign: 'center', marginTop: 24, letterSpacing: 1 },
});
