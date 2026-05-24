import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, ImageBackground, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useGame, xpForLevel } from '@/context/GameContext';

const { width: SW, height: SH } = Dimensions.get('window');
const IS_LANDSCAPE = SW > SH;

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
          <Feather name={icon as any} size={14} color="#C8A84B" />
        </View>
        <Text style={styles.menuItemLabel}>{label}</Text>
        {badge && <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View>}
        <Feather name="chevron-right" size={12} color="#444" />
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function MainMenu() {
  const { state, isLoaded } = useGame();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(-30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(titleAnim, { toValue: 0, tension: 70, friction: 12, useNativeDriver: true }),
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
        <LinearGradient colors={['rgba(0,0,0,0.3)', 'rgba(5,5,10,0.88)', '#050508']} style={styles.gradient}>

          {IS_LANDSCAPE ? (
            /* ─── LANDSCAPE: 2-column layout ─── */
            <View style={styles.landscapeRoot}>

              {/* LEFT COLUMN: title + player card */}
              <Animated.View style={[styles.leftCol, { opacity: fadeAnim, transform: [{ translateY: titleAnim }] }]}>
                <Text style={styles.subtitle}>ТАКТИЧЕСКИЙ ШУТЕР</Text>
                <Text style={styles.title}>СТАЛЬНОЙ{'\n'}РУБЕЖ</Text>
                <View style={styles.titleUnderline} />

                {/* Player card compact */}
                <View style={styles.playerCard}>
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
                      <Feather name="star" size={10} color="#C8A84B" />
                      <Text style={styles.goldAmount}>{state.gold}</Text>
                    </View>
                  </View>
                  <View style={styles.statsRow}>
                    <View style={styles.statChip}><Text style={styles.statChipVal}>{state.totalKills}</Text><Text style={styles.statChipLabel}>УБИЙСТВ</Text></View>
                    <View style={styles.statChip}><Text style={styles.statChipVal}>{state.highScore}</Text><Text style={styles.statChipLabel}>РЕКОРД</Text></View>
                    <View style={styles.statChip}><Text style={styles.statChipVal}>{state.completedZones.length}/8</Text><Text style={styles.statChipLabel}>ЗОН</Text></View>
                    <View style={styles.statChip}><Text style={styles.statChipVal}>{state.achievements.length}</Text><Text style={styles.statChipLabel}>ДОСТИЖ.</Text></View>
                  </View>
                </View>
              </Animated.View>

              {/* RIGHT COLUMN: play button + menu */}
              <Animated.View style={[styles.rightCol, { opacity: fadeAnim }]}>
                <TouchableOpacity style={styles.playBtn} onPress={() => router.push('/game')} activeOpacity={0.85}>
                  <LinearGradient colors={['#D4B44E', '#C8A84B', '#A88B3A']} style={styles.playBtnGrad}>
                    <Feather name="play-circle" size={20} color="#0A0A0C" />
                    <Text style={styles.playBtnText}>В БОЙ!</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <ScrollView showsVerticalScrollIndicator={false} style={styles.menuScroll}>
                  <View style={styles.menuGrid}>
                    <MenuItem label="ОРУЖЕЙНАЯ" icon="crosshair" onPress={() => router.push('/armory')} badge={`${state.ownedWeapons.length}/8`} />
                    <MenuItem label="ПЕРСОНАЖ" icon="user" onPress={() => router.push('/character')} badge={state.skillPoints > 0 ? `+${state.skillPoints}` : undefined} />
                    <MenuItem label="БАЗА" icon="home" onPress={() => router.push('/base')} />
                    <MenuItem label="КОМПАНЬОН" icon="heart" onPress={() => router.push('/companion')} />
                    <MenuItem label="КАРТА МИРА" icon="map" onPress={() => router.push('/world-map')} />
                    <MenuItem label="ЗАДАНИЯ" icon="list" onPress={() => router.push('/quests')} badge={state.activeQuestIds.length > 0 ? String(state.activeQuestIds.length) : undefined} />
                    <MenuItem label="ДОСТИЖЕНИЯ" icon="award" onPress={() => router.push('/achievements')} />
                    <MenuItem label="НАСТРОЙКИ" icon="settings" onPress={() => router.push('/settings')} />
                  </View>
                </ScrollView>
              </Animated.View>

            </View>
          ) : (
            /* ─── PORTRAIT fallback: single column ─── */
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
              <Animated.View style={[styles.titleBlock, { opacity: fadeAnim, transform: [{ translateY: titleAnim }] }]}>
                <Text style={styles.subtitle}>ТАКТИЧЕСКИЙ ШУТЕР</Text>
                <Text style={styles.title}>СТАЛЬНОЙ{'\n'}РУБЕЖ</Text>
                <View style={styles.titleUnderline} />
              </Animated.View>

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

              <Animated.View style={{ opacity: fadeAnim }}>
                <TouchableOpacity style={styles.playBtn} onPress={() => router.push('/game')} activeOpacity={0.85}>
                  <LinearGradient colors={['#D4B44E', '#C8A84B', '#A88B3A']} style={styles.playBtnGrad}>
                    <Feather name="play-circle" size={22} color="#0A0A0C" />
                    <Text style={styles.playBtnText}>В БОЙ!</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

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

              <Text style={styles.version}>v1.0.0 • 2047 • СТАЛЬНОЙ РУБЕЖ</Text>
            </ScrollView>
          )}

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

  /* Landscape layout */
  landscapeRoot: { flex: 1, flexDirection: 'row' },
  leftCol: { width: SW * 0.42, paddingTop: 18, paddingLeft: 24, paddingRight: 16, justifyContent: 'center' },
  rightCol: { flex: 1, paddingTop: 12, paddingRight: 20, paddingLeft: 8 },
  menuScroll: { flex: 1 },
  menuGrid: { gap: 4, paddingBottom: 10 },

  /* Portrait layout */
  scroll: { paddingBottom: 40 },
  titleBlock: { paddingTop: SH * 0.12, paddingHorizontal: 28, marginBottom: 20 },
  menuList: { marginHorizontal: 20, gap: 6 },

  /* Shared title */
  subtitle: { color: '#C8A84B', fontSize: 9, fontWeight: '700', letterSpacing: 5, marginBottom: 6 },
  title: { color: '#FFFFFF', fontSize: IS_LANDSCAPE ? 34 : 48, fontWeight: '900', letterSpacing: 2, lineHeight: IS_LANDSCAPE ? 38 : 52, textShadowColor: 'rgba(200,168,75,0.3)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 10 },
  titleUnderline: { width: 50, height: 3, backgroundColor: '#C8A84B', marginTop: 8, marginBottom: 12, borderRadius: 2 },

  /* Player card */
  playerCard: { marginBottom: 10, backgroundColor: 'rgba(14,14,22,0.9)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(200,168,75,0.25)', padding: 12 },
  playerCardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  levelBadge: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(200,168,75,0.12)', borderWidth: 2, borderColor: '#C8A84B', justifyContent: 'center', alignItems: 'center' },
  levelNum: { color: '#C8A84B', fontSize: 17, fontWeight: '900' },
  levelLabel: { color: '#C8A84B', fontSize: 7, fontWeight: '700', letterSpacing: 1 },
  playerInfo: { flex: 1 },
  playerTitle: { color: '#AAA', fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 5 },
  xpBarBg: { height: 4, backgroundColor: 'rgba(200,168,75,0.15)', borderRadius: 3, overflow: 'hidden', marginBottom: 3 },
  xpBarFill: { height: '100%', backgroundColor: '#C8A84B', borderRadius: 3 },
  xpText: { color: '#666', fontSize: 9 },
  goldBlock: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(200,168,75,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(200,168,75,0.2)' },
  goldAmount: { color: '#C8A84B', fontSize: 13, fontWeight: '800' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statChip: { alignItems: 'center' },
  statChipVal: { color: '#E8E0D0', fontSize: 14, fontWeight: '800' },
  statChipLabel: { color: '#555', fontSize: 7, fontWeight: '600', letterSpacing: 1 },

  /* Play button */
  playBtn: { marginBottom: 10, borderRadius: 8, overflow: 'hidden', elevation: 8, shadowColor: '#C8A84B', shadowOpacity: 0.4, shadowRadius: 12 },
  playBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: IS_LANDSCAPE ? 13 : 18, gap: 10 },
  playBtnText: { color: '#0A0A0C', fontSize: IS_LANDSCAPE ? 15 : 18, fontWeight: '900', letterSpacing: 3 },

  /* Menu items */
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(14,14,22,0.85)', borderRadius: 6, borderWidth: 1, borderColor: 'rgba(40,40,55,0.8)', paddingHorizontal: 12, paddingVertical: IS_LANDSCAPE ? 9 : 13, gap: 10 },
  menuItemIcon: { width: 28, height: 28, borderRadius: 5, backgroundColor: 'rgba(200,168,75,0.1)', justifyContent: 'center', alignItems: 'center' },
  menuItemLabel: { flex: 1, color: '#C8C0B0', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  badge: { backgroundColor: 'rgba(200,168,75,0.2)', borderRadius: 3, paddingHorizontal: 5, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(200,168,75,0.4)' },
  badgeText: { color: '#C8A84B', fontSize: 9, fontWeight: '700' },

  version: { color: '#333', fontSize: 10, textAlign: 'center', marginTop: 20, letterSpacing: 1 },
});
