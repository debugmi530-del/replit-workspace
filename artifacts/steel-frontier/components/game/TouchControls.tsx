import React, { useRef } from 'react';
import { Dimensions, PanResponder, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

const { width: SW, height: SH } = Dimensions.get('window');
const JOYSTICK_SIZE = 120;
const JOYSTICK_THUMB = 48;
const HALF = JOYSTICK_SIZE / 2;

interface Props {
  onMove: (dx: number, dy: number) => void;
  onLook: (deltaX: number) => void;
  onFire: () => void;
  onCrouch: () => void;
  onReload: () => void;
  onSwitchWeapon: () => void;
  onOpenMenu: () => void;
  crouching: boolean;
  isFiring: boolean;
}

export default function TouchControls({ onMove, onLook, onFire, onCrouch, onReload, onSwitchWeapon, onOpenMenu, crouching, isFiring }: Props) {
  const thumbPos = useRef({ x: 0, y: 0 });
  const joystickBase = useRef({ x: 0, y: 0 });
  const lastLookX = useRef<number | null>(null);

  const movePR = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      joystickBase.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
      thumbPos.current = { x: 0, y: 0 };
    },
    onPanResponderMove: (_, gs) => {
      const dx = Math.max(-HALF, Math.min(HALF, gs.dx));
      const dy = Math.max(-HALF, Math.min(HALF, gs.dy));
      const mag = Math.sqrt(dx * dx + dy * dy);
      const norm = mag > HALF ? HALF / mag : 1;
      thumbPos.current = { x: dx * norm, y: dy * norm };
      onMove(dx * norm / HALF, dy * norm / HALF);
    },
    onPanResponderRelease: () => {
      thumbPos.current = { x: 0, y: 0 };
      onMove(0, 0);
    },
  });

  const lookPR = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => { lastLookX.current = e.nativeEvent.pageX; },
    onPanResponderMove: (e) => {
      if (lastLookX.current !== null) {
        const delta = e.nativeEvent.pageX - lastLookX.current;
        lastLookX.current = e.nativeEvent.pageX;
        onLook(delta);
      }
    },
    onPanResponderRelease: () => { lastLookX.current = null; },
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Left joystick zone */}
      <View style={styles.leftZone} {...movePR.panHandlers}>
        <View style={styles.joystickBase}>
          <View style={[styles.joystickThumb, { transform: [{ translateX: thumbPos.current.x }, { translateY: thumbPos.current.y }] }]} />
        </View>
      </View>

      {/* Right look zone */}
      <View style={styles.rightZone} {...lookPR.panHandlers} />

      {/* Menu button */}
      <TouchableOpacity style={styles.menuBtn} onPress={onOpenMenu}>
        <Feather name="menu" size={20} color="#C8A84B" />
      </TouchableOpacity>

      {/* Crouch */}
      <TouchableOpacity style={[styles.crouchBtn, crouching && styles.btnActive]} onPress={onCrouch}>
        <Feather name="arrow-down-circle" size={22} color={crouching ? '#C8A84B' : '#888'} />
      </TouchableOpacity>

      {/* Switch weapon */}
      <TouchableOpacity style={styles.switchBtn} onPress={onSwitchWeapon}>
        <Feather name="refresh-cw" size={22} color="#888" />
      </TouchableOpacity>

      {/* Reload */}
      <TouchableOpacity style={styles.reloadBtn} onPress={onReload}>
        <Text style={styles.reloadText}>R</Text>
      </TouchableOpacity>

      {/* FIRE button */}
      <TouchableOpacity
        style={[styles.fireBtn, isFiring && styles.fireBtnActive]}
        onPressIn={onFire}
        activeOpacity={0.7}
      >
        <View style={styles.fireBtnInner}>
          <Text style={styles.fireBtnText}>ОГОНЬ</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  leftZone: {
    position: 'absolute', left: 0, bottom: 0,
    width: SW * 0.42, height: SH * 0.5,
    justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40,
  },
  rightZone: {
    position: 'absolute', right: 0, top: 0,
    width: SW * 0.58, height: SH * 0.7,
  },
  joystickBase: {
    width: JOYSTICK_SIZE, height: JOYSTICK_SIZE, borderRadius: JOYSTICK_SIZE / 2,
    backgroundColor: 'rgba(200,168,75,0.12)',
    borderWidth: 2, borderColor: 'rgba(200,168,75,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  joystickThumb: {
    width: JOYSTICK_THUMB, height: JOYSTICK_THUMB, borderRadius: JOYSTICK_THUMB / 2,
    backgroundColor: 'rgba(200,168,75,0.6)',
    borderWidth: 2, borderColor: '#C8A84B',
  },
  menuBtn: {
    position: 'absolute', top: 12, left: 14,
    width: 36, height: 36, borderRadius: 6,
    backgroundColor: 'rgba(10,10,15,0.7)',
    justifyContent: 'center', alignItems: 'center',
  },
  crouchBtn: {
    position: 'absolute', bottom: 130, right: 145,
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(20,20,28,0.8)',
    borderWidth: 1, borderColor: '#333',
    justifyContent: 'center', alignItems: 'center',
  },
  switchBtn: {
    position: 'absolute', bottom: 130, right: 90,
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(20,20,28,0.8)',
    borderWidth: 1, borderColor: '#333',
    justifyContent: 'center', alignItems: 'center',
  },
  reloadBtn: {
    position: 'absolute', bottom: 130, right: 35,
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(20,20,28,0.8)',
    borderWidth: 1, borderColor: '#333',
    justifyContent: 'center', alignItems: 'center',
  },
  reloadText: { color: '#AAA', fontSize: 18, fontWeight: '700' },
  fireBtn: {
    position: 'absolute', bottom: 30, right: 24,
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(180,30,30,0.85)',
    borderWidth: 3, borderColor: '#CC2222',
    justifyContent: 'center', alignItems: 'center',
  },
  fireBtnActive: { backgroundColor: 'rgba(220,40,40,0.95)', transform: [{ scale: 0.95 }] },
  fireBtnInner: { justifyContent: 'center', alignItems: 'center' },
  fireBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  btnActive: { borderColor: '#C8A84B' },
});
