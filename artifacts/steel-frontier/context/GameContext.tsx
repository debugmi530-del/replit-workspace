import React, { createContext, useContext, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WeaponId, ZoneId, INITIAL_AMMO, BuildingId } from '@/constants/gameData';

const SAVE_KEY = '@steel_frontier_save';

export function xpForLevel(level: number) { return level * 250; }

export interface PlayerStats {
  strength: number;
  endurance: number;
  accuracy: number;
  speed: number;
  stealth: number;
}

export interface CompanionState {
  name: string;
  level: number;
  xp: number;
  health: number;
  maxHealth: number;
  damage: number;
  isActive: boolean;
}

export interface BaseState {
  barracks: number;
  armory: number;
  medical: number;
  storage: number;
  workshop: number;
  watchtower: number;
}

export interface GameSaveState {
  level: number;
  xp: number;
  gold: number;
  maxHealth: number;
  maxArmor: number;
  skillPoints: number;
  stats: PlayerStats;
  perks: string[];
  appearance: { skinTone: number; outfit: number; helmetType: number; faceType: number };
  ownedWeapons: WeaponId[];
  currentWeapon: WeaponId;
  weaponAttachments: Partial<Record<WeaponId, string[]>>;
  ammo: Record<WeaponId, number>;
  base: BaseState;
  companion: CompanionState;
  currentZone: ZoneId;
  unlockedZones: ZoneId[];
  completedZones: ZoneId[];
  activeQuestIds: string[];
  completedQuestIds: string[];
  totalKills: number;
  totalDeaths: number;
  headshotKills: number;
  stealthKills: number;
  bossKills: number;
  achievements: string[];
  musicVolume: number;
  sfxVolume: number;
  sensitivity: number;
  quality: 'low' | 'medium' | 'high';
  lastSaveTime: number;
  highScore: number;
}

const INITIAL_STATE: GameSaveState = {
  level: 1, xp: 0, gold: 300, maxHealth: 100, maxArmor: 50, skillPoints: 0,
  stats: { strength: 1, endurance: 1, accuracy: 1, speed: 1, stealth: 1 },
  perks: [],
  appearance: { skinTone: 0, outfit: 0, helmetType: 0, faceType: 0 },
  ownedWeapons: ['pistol'],
  currentWeapon: 'pistol',
  weaponAttachments: {},
  ammo: { ...INITIAL_AMMO },
  base: { barracks: 0, armory: 0, medical: 0, storage: 0, workshop: 0, watchtower: 0 },
  companion: { name: 'Макс', level: 1, xp: 0, health: 50, maxHealth: 50, damage: 15, isActive: true },
  currentZone: 'factory',
  unlockedZones: ['factory'],
  completedZones: [],
  activeQuestIds: ['q1'],
  completedQuestIds: [],
  totalKills: 0, totalDeaths: 0, headshotKills: 0, stealthKills: 0, bossKills: 0,
  achievements: [],
  musicVolume: 0.7, sfxVolume: 0.8, sensitivity: 1.0,
  quality: 'medium',
  lastSaveTime: Date.now(),
  highScore: 0,
};

type Action =
  | { type: 'LOAD'; payload: GameSaveState }
  | { type: 'ADD_GOLD'; amount: number }
  | { type: 'SPEND_GOLD'; amount: number }
  | { type: 'ADD_XP'; amount: number }
  | { type: 'ADD_KILL'; headshot?: boolean; stealth?: boolean; boss?: boolean }
  | { type: 'ADD_DEATH' }
  | { type: 'EQUIP_WEAPON'; weapon: WeaponId }
  | { type: 'UNLOCK_WEAPON'; weapon: WeaponId }
  | { type: 'ADD_ATTACHMENT'; weapon: WeaponId; attachmentId: string }
  | { type: 'REMOVE_ATTACHMENT'; weapon: WeaponId; attachmentId: string }
  | { type: 'UPDATE_AMMO'; weapon: WeaponId; amount: number }
  | { type: 'UPGRADE_BUILDING'; building: BuildingId }
  | { type: 'UPGRADE_COMPANION' }
  | { type: 'UPGRADE_STAT'; stat: keyof PlayerStats }
  | { type: 'UNLOCK_ZONE'; zone: ZoneId }
  | { type: 'COMPLETE_ZONE'; zone: ZoneId }
  | { type: 'SET_ZONE'; zone: ZoneId }
  | { type: 'COMPLETE_QUEST'; questId: string }
  | { type: 'UNLOCK_ACHIEVEMENT'; id: string }
  | { type: 'UPDATE_SCORE'; score: number }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<GameSaveState> }
  | { type: 'RESET' };

function reducer(state: GameSaveState, action: Action): GameSaveState {
  switch (action.type) {
    case 'LOAD': return { ...action.payload };
    case 'ADD_GOLD': return { ...state, gold: state.gold + action.amount };
    case 'SPEND_GOLD': return { ...state, gold: Math.max(0, state.gold - action.amount) };
    case 'ADD_XP': {
      const newXp = state.xp + action.amount;
      const xpNeeded = xpForLevel(state.level);
      if (newXp >= xpNeeded && state.level < 50) {
        return { ...state, xp: newXp - xpNeeded, level: state.level + 1, skillPoints: state.skillPoints + 1 };
      }
      return { ...state, xp: newXp };
    }
    case 'ADD_KILL': return {
      ...state,
      totalKills: state.totalKills + 1,
      headshotKills: state.headshotKills + (action.headshot ? 1 : 0),
      stealthKills: state.stealthKills + (action.stealth ? 1 : 0),
      bossKills: state.bossKills + (action.boss ? 1 : 0),
    };
    case 'ADD_DEATH': return { ...state, totalDeaths: state.totalDeaths + 1 };
    case 'EQUIP_WEAPON': return { ...state, currentWeapon: action.weapon };
    case 'UNLOCK_WEAPON': return {
      ...state,
      ownedWeapons: state.ownedWeapons.includes(action.weapon)
        ? state.ownedWeapons
        : [...state.ownedWeapons, action.weapon],
    };
    case 'ADD_ATTACHMENT': {
      const current = state.weaponAttachments[action.weapon] ?? [];
      return {
        ...state,
        weaponAttachments: {
          ...state.weaponAttachments,
          [action.weapon]: [...current, action.attachmentId],
        },
      };
    }
    case 'REMOVE_ATTACHMENT': {
      const current = state.weaponAttachments[action.weapon] ?? [];
      return {
        ...state,
        weaponAttachments: {
          ...state.weaponAttachments,
          [action.weapon]: current.filter(a => a !== action.attachmentId),
        },
      };
    }
    case 'UPDATE_AMMO': return {
      ...state,
      ammo: { ...state.ammo, [action.weapon]: Math.max(0, action.amount) },
    };
    case 'UPGRADE_BUILDING': {
      const current = state.base[action.building];
      return {
        ...state,
        base: { ...state.base, [action.building]: current + 1 },
      };
    }
    case 'UPGRADE_COMPANION': return {
      ...state,
      companion: {
        ...state.companion,
        level: state.companion.level + 1,
        maxHealth: state.companion.maxHealth + 20,
        health: state.companion.maxHealth + 20,
        damage: state.companion.damage + 10,
      },
    };
    case 'UPGRADE_STAT': {
      const currentVal = state.stats[action.stat];
      if (currentVal >= 5 || state.skillPoints <= 0) return state;
      return {
        ...state,
        skillPoints: state.skillPoints - 1,
        stats: { ...state.stats, [action.stat]: currentVal + 1 },
      };
    }
    case 'UNLOCK_ZONE': return {
      ...state,
      unlockedZones: state.unlockedZones.includes(action.zone)
        ? state.unlockedZones
        : [...state.unlockedZones, action.zone],
    };
    case 'COMPLETE_ZONE': return {
      ...state,
      completedZones: state.completedZones.includes(action.zone)
        ? state.completedZones
        : [...state.completedZones, action.zone],
    };
    case 'SET_ZONE': return { ...state, currentZone: action.zone };
    case 'COMPLETE_QUEST': return {
      ...state,
      activeQuestIds: state.activeQuestIds.filter(id => id !== action.questId),
      completedQuestIds: [...state.completedQuestIds, action.questId],
    };
    case 'UNLOCK_ACHIEVEMENT': return {
      ...state,
      achievements: state.achievements.includes(action.id) ? state.achievements : [...state.achievements, action.id],
    };
    case 'UPDATE_SCORE': return { ...state, highScore: Math.max(state.highScore, action.score) };
    case 'UPDATE_SETTINGS': return { ...state, ...action.settings };
    case 'RESET': return { ...INITIAL_STATE };
    default: return state;
  }
}

interface GameContextType {
  state: GameSaveState;
  dispatch: React.Dispatch<Action>;
  saveGame: () => Promise<void>;
  isLoaded: boolean;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [isLoaded, setIsLoaded] = React.useState(false);

  useEffect(() => {
    AsyncStorage.getItem(SAVE_KEY).then(data => {
      if (data) {
        try {
          const parsed = JSON.parse(data) as GameSaveState;
          dispatch({ type: 'LOAD', payload: { ...INITIAL_STATE, ...parsed } });
        } catch { /* use default */ }
      }
      setIsLoaded(true);
    });
  }, []);

  const saveGame = async () => {
    const toSave = { ...state, lastSaveTime: Date.now() };
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(toSave));
  };

  useEffect(() => {
    if (isLoaded) {
      const t = setTimeout(() => saveGame(), 2000);
      return () => clearTimeout(t);
    }
  }, [state, isLoaded]);

  return (
    <GameContext.Provider value={{ state, dispatch, saveGame, isLoaded }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
