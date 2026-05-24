import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, StyleSheet, View } from 'react-native';
import { WeaponId } from '@/constants/gameData';

const { width: SW, height: SH } = Dimensions.get('window');

const WEAPON_IMAGES: Partial<Record<WeaponId, any>> = {
  ak74: require('@/assets/images/weapon_ak74.png'),
};

const WEAPON_COLORS: Record<WeaponId, string> = {
  pistol: '#AAA',
  ak74: '#8B7355',
  shotgun: '#666',
  svd: '#6B8E6B',
  rpg: '#8B6914',
  grenade: '#556B2F',
  knife: '#C0C0C0',
  flamethrower: '#FF4400',
};

interface Props {
  weapon: WeaponId;
  isShooting: boolean;
  isReloading: boolean;
  crouching: boolean;
}

export default function WeaponView({ weapon, isShooting, isReloading, crouching }: Props) {
  const bobAnim = useRef(new Animated.Value(0)).current;
  const recoilAnim = useRef(new Animated.Value(0)).current;
  const reloadAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const bob = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, { toValue: 6, duration: 500, useNativeDriver: true }),
        Animated.timing(bobAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    );
    bob.start();
    return () => bob.stop();
  }, []);

  useEffect(() => {
    if (isShooting) {
      Animated.sequence([
        Animated.timing(recoilAnim, { toValue: -30, duration: 60, useNativeDriver: true }),
        Animated.timing(recoilAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      ]).start();
    }
  }, [isShooting]);

  useEffect(() => {
    if (isReloading) {
      Animated.sequence([
        Animated.timing(reloadAnim, { toValue: 80, duration: 400, useNativeDriver: true }),
        Animated.timing(reloadAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start();
    }
  }, [isReloading]);

  const hasImage = !!WEAPON_IMAGES[weapon];
  const color = WEAPON_COLORS[weapon];
  const yOffset = crouching ? 20 : 0;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY: Animated.add(Animated.add(bobAnim, recoilAnim), new Animated.Value(yOffset)) },
            { translateX: reloadAnim },
          ],
        },
      ]}
      pointerEvents="none"
    >
      {hasImage ? (
        <Image
          source={WEAPON_IMAGES[weapon]}
          style={styles.weaponImage}
          resizeMode="contain"
        />
      ) : (
        <View style={styles.weaponFallback}>
          <View style={[styles.weaponBody, { backgroundColor: color }]} />
          <View style={[styles.weaponHandle, { backgroundColor: color }]} />
          {isShooting && <View style={styles.muzzleFlash} />}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute', bottom: -10, right: -20,
    width: SW * 0.65, height: SH * 0.4,
    pointerEvents: 'none',
  },
  weaponImage: { width: '100%', height: '100%' },
  weaponFallback: { flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', paddingBottom: 20, paddingRight: 30 },
  weaponBody: { width: 160, height: 40, borderRadius: 4, marginBottom: 8 },
  weaponHandle: { width: 40, height: 60, borderRadius: 4, marginRight: 30 },
  muzzleFlash: {
    position: 'absolute', top: 20, left: 0, width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#FFDD44', opacity: 0.9,
  },
});
