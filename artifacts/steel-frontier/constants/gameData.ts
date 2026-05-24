export type WeaponId = 'pistol' | 'ak74' | 'shotgun' | 'svd' | 'rpg' | 'grenade' | 'knife' | 'flamethrower';
export type ZoneId = 'factory' | 'metro' | 'forest' | 'bunker' | 'airport' | 'lab' | 'city' | 'boss';
export type WeatherType = 'clear' | 'rain' | 'fog' | 'storm';
export type EnemyType = 'marauder' | 'mercenary' | 'mutant' | 'sniper' | 'berserker' | 'mega_mutant';
export type AttachmentType = 'scope' | 'silencer' | 'extended_mag' | 'foregrip' | 'laser';
export type PerkId = 'strength' | 'endurance' | 'accuracy' | 'speed' | 'stealth';
export type BuildingId = 'barracks' | 'armory' | 'medical' | 'storage' | 'workshop' | 'watchtower';

export interface Weapon {
  id: WeaponId;
  name: string;
  damage: number;
  fireRate: number;
  accuracy: number;
  range: number;
  ammoCapacity: number;
  reloadTime: number;
  unlockCost: number;
  description: string;
  color: string;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  name: string;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  damage: number;
  speed: number;
  angle: number;
  state: 'patrol' | 'chase' | 'attack' | 'dead';
  alertRadius: number;
  attackRadius: number;
  attackCooldown: number;
  lastAttack: number;
  loot: { gold: number; ammoChance: number };
}

export interface Attachment {
  id: string;
  type: AttachmentType;
  name: string;
  description: string;
  cost: number;
  effect: { accuracy?: number; range?: number; ammoCapacity?: number; damage?: number };
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  reward: { xp: number; gold: number; weapon?: WeaponId };
  zone: ZoneId;
}

export interface Building {
  id: BuildingId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[];
  bonuses: string[];
  icon: string;
}

export interface Zone {
  id: ZoneId;
  name: string;
  description: string;
  difficulty: number;
  enemies: EnemyType[];
  unlockLevel: number;
}

export const WEAPONS: Record<WeaponId, Weapon> = {
  pistol: {
    id: 'pistol', name: 'ПМ Пистолет', damage: 25, fireRate: 3, accuracy: 0.72,
    range: 15, ammoCapacity: 15, reloadTime: 1.5, unlockCost: 0,
    description: 'Надёжный советский пистолет. Всегда под рукой.', color: '#aaaaaa',
  },
  ak74: {
    id: 'ak74', name: 'АК-74', damage: 40, fireRate: 8, accuracy: 0.65,
    range: 25, ammoCapacity: 30, reloadTime: 2.2, unlockCost: 500,
    description: 'Легендарный автомат. Смертоносен в умелых руках.', color: '#8B7355',
  },
  shotgun: {
    id: 'shotgun', name: 'СПАС-12', damage: 90, fireRate: 1.2, accuracy: 0.5,
    range: 8, ammoCapacity: 8, reloadTime: 3.0, unlockCost: 800,
    description: 'Дробовик для ближнего боя. Разносит врагов в упор.', color: '#555555',
  },
  svd: {
    id: 'svd', name: 'СВД Снайпер', damage: 120, fireRate: 0.8, accuracy: 0.95,
    range: 50, ammoCapacity: 10, reloadTime: 2.5, unlockCost: 1500,
    description: 'Снайперская винтовка Драгунова. Один выстрел — один труп.', color: '#6B8E6B',
  },
  rpg: {
    id: 'rpg', name: 'РПГ-7', damage: 300, fireRate: 0.3, accuracy: 0.85,
    range: 40, ammoCapacity: 1, reloadTime: 4.0, unlockCost: 2500,
    description: 'Ракетный гранатомёт. Уничтожает группы врагов.', color: '#8B6914',
  },
  grenade: {
    id: 'grenade', name: 'Граната Ф-1', damage: 200, fireRate: 1.0, accuracy: 0.7,
    range: 20, ammoCapacity: 3, reloadTime: 1.0, unlockCost: 300,
    description: 'Осколочная граната. Бросай и прячься.', color: '#556B2F',
  },
  knife: {
    id: 'knife', name: 'Тактический нож', damage: 60, fireRate: 4, accuracy: 1.0,
    range: 2, ammoCapacity: 999, reloadTime: 0.1, unlockCost: 200,
    description: 'Бесшумное устранение. Незаменим при стелсе.', color: '#C0C0C0',
  },
  flamethrower: {
    id: 'flamethrower', name: 'Огнемёт', damage: 30, fireRate: 20, accuracy: 0.9,
    range: 6, ammoCapacity: 200, reloadTime: 3.5, unlockCost: 3000,
    description: 'Непрерывный поток огня. Сжигает всё живое.', color: '#FF6600',
  },
};

export const ATTACHMENTS: Attachment[] = [
  { id: 'scope_x4', type: 'scope', name: 'Прицел x4', description: '+30% точность, +20% дальность', cost: 300, effect: { accuracy: 0.3, range: 0.2 } },
  { id: 'scope_x8', type: 'scope', name: 'Прицел x8', description: '+50% точность, +40% дальность', cost: 600, effect: { accuracy: 0.5, range: 0.4 } },
  { id: 'silencer', type: 'silencer', name: 'Глушитель', description: 'Бесшумная стрельба, -10% урон', cost: 400, effect: { damage: -0.1 } },
  { id: 'ext_mag_30', type: 'extended_mag', name: 'Магазин x1.5', description: '+50% вместимость патронов', cost: 250, effect: { ammoCapacity: 0.5 } },
  { id: 'ext_mag_2x', type: 'extended_mag', name: 'Магазин x2', description: '+100% вместимость патронов', cost: 500, effect: { ammoCapacity: 1.0 } },
  { id: 'foregrip', type: 'foregrip', name: 'Рукоять', description: '+15% точность', cost: 200, effect: { accuracy: 0.15 } },
  { id: 'laser', type: 'laser', name: 'Лазерный прицел', description: '+20% точность', cost: 350, effect: { accuracy: 0.2 } },
];

export const ENEMY_TEMPLATES: Record<EnemyType, Omit<Enemy, 'id' | 'x' | 'y' | 'angle' | 'state' | 'lastAttack'>> = {
  marauder:   { type: 'marauder',   name: 'Мародёр',    health: 60,   maxHealth: 60,   damage: 18,  speed: 0.03,  alertRadius: 5,  attackRadius: 1.2, attackCooldown: 1500, loot: { gold: 15,  ammoChance: 0.4 } },
  mercenary:  { type: 'mercenary',  name: 'Наёмник',    health: 120,  maxHealth: 120,  damage: 25,  speed: 0.025, alertRadius: 7,  attackRadius: 1.5, attackCooldown: 1200, loot: { gold: 30,  ammoChance: 0.6 } },
  mutant:     { type: 'mutant',     name: 'Мутант',     health: 80,   maxHealth: 80,   damage: 30,  speed: 0.055, alertRadius: 4,  attackRadius: 1.0, attackCooldown: 1000, loot: { gold: 20,  ammoChance: 0.2 } },
  sniper:     { type: 'sniper',     name: 'Снайпер',    health: 70,   maxHealth: 70,   damage: 45,  speed: 0.01,  alertRadius: 12, attackRadius: 8,   attackCooldown: 2500, loot: { gold: 40,  ammoChance: 0.8 } },
  berserker:  { type: 'berserker',  name: 'Берсерк',    health: 200,  maxHealth: 200,  damage: 40,  speed: 0.045, alertRadius: 6,  attackRadius: 1.2, attackCooldown: 800,  loot: { gold: 60,  ammoChance: 0.5 } },
  mega_mutant:{ type: 'mega_mutant',name: 'Мегамутант', health: 1000, maxHealth: 1000, damage: 70,  speed: 0.02,  alertRadius: 15, attackRadius: 2.0, attackCooldown: 1500, loot: { gold: 500, ammoChance: 1.0 } },
};

export const QUESTS: Quest[] = [
  {
    id: 'q1', title: 'Зачистка завода', description: 'Уничтожь мародёров на заводе',
    objectives: ['Убить 10 мародёров', 'Найти пропавший груз'],
    reward: { xp: 200, gold: 150 }, zone: 'factory',
  },
  {
    id: 'q2', title: 'Подземная угроза', description: 'Исследуй туннели метро',
    objectives: ['Добраться до станции Д', 'Убить снайпера'],
    reward: { xp: 350, gold: 250, weapon: 'svd' }, zone: 'metro',
  },
  {
    id: 'q3', title: 'Лесной патруль', description: 'Патрулируй периметр базы',
    objectives: ['Уничтожить 5 мутантов', 'Установить 3 мины'],
    reward: { xp: 180, gold: 120 }, zone: 'forest',
  },
  {
    id: 'q4', title: 'Секрет бункера', description: 'Найди данные в бункере',
    objectives: ['Взломать терминал', 'Уничтожить патрули'],
    reward: { xp: 500, gold: 400 }, zone: 'bunker',
  },
  {
    id: 'q5', title: 'Воздушный удар', description: 'Захвати аэропорт',
    objectives: ['Убить командира наёмников', 'Защитить взлётную полосу'],
    reward: { xp: 600, gold: 500, weapon: 'rpg' }, zone: 'airport',
  },
];

export const BUILDINGS: Building[] = [
  { id: 'barracks', name: 'Казарма', description: 'Улучшает компаньона и союзников', maxLevel: 5, costs: [100, 250, 500, 1000, 2000], bonuses: ['+1 компаньон', '+10% атака', '+20% здоровье', '+2 слота', 'Элитный отряд'], icon: 'home' },
  { id: 'armory', name: 'Оружейная', description: 'Улучшает оружие и патроны', maxLevel: 5, costs: [150, 300, 600, 1200, 2500], bonuses: ['+10% урон', 'Новые модули', '+20% патроны', '+30% урон', 'Экзо-броня'], icon: 'shield' },
  { id: 'medical', name: 'Медпункт', description: 'Восстановление и здоровье', maxLevel: 5, costs: [120, 240, 480, 960, 1920], bonuses: ['+20 здоровья', 'Аптечки x2', '+50 здоровья', 'Авто-лечение', 'Броня +30'], icon: 'plus-circle' },
  { id: 'storage', name: 'Склад', description: 'Хранение ресурсов и лута', maxLevel: 5, costs: [80, 160, 320, 640, 1280], bonuses: ['+5 слотов', '+10 слотов', '+15 слотов', '+25 слотов', 'Безлимит'], icon: 'archive' },
  { id: 'workshop', name: 'Мастерская', description: 'Крафтинг предметов', maxLevel: 5, costs: [200, 400, 800, 1600, 3200], bonuses: ['Базовый крафт', 'Улучшение брони', 'Крафт оружия', 'Взрывчатка', 'Экзо-крафт'], icon: 'tool' },
  { id: 'watchtower', name: 'Вышка', description: 'Разведка и предупреждение', maxLevel: 3, costs: [300, 600, 1200], bonuses: ['Радар врагов', '+Дальность', 'Авто-охрана'], icon: 'eye' },
];

export const PERKS: Record<PerkId, { name: string; description: string; bonuses: string[] }> = {
  strength: { name: 'Сила', description: 'Ближний бой и переноска', bonuses: ['+15% урон в ближнем бою', '+30% урон ближний бой', '+50% урон ближний бой', '+75% урон', '+100% урон + нокдаун'] },
  endurance: { name: 'Выносливость', description: 'Здоровье и броня', bonuses: ['+25 здоровья', '+50 здоровья', '+100 здоровья + регенерация', '+20% броня', '+50% здоровье и броня'] },
  accuracy: { name: 'Меткость', description: 'Точность стрельбы', bonuses: ['+10% точность', '+20% точность', '+35% точность', '+50% точность', 'Перфект-стрельба'] },
  speed: { name: 'Скорость', description: 'Движение и реакция', bonuses: ['+10% скорость', '+20% скорость', '+35% скорость', '+50% скорость', 'Сверхскорость'] },
  stealth: { name: 'Скрытность', description: 'Тихое устранение', bonuses: ['Тихие шаги', '+50% стелс-урон', 'Невидимость 3с', 'Полный стелс', 'Тень'] },
};

export const ACHIEVEMENTS = [
  { id: 'first_kill', title: 'Первая кровь', description: 'Убей первого врага', icon: 'target' },
  { id: 'kills_10', title: 'Солдат', description: 'Убей 10 врагов', icon: 'shield' },
  { id: 'kills_50', title: 'Ветеран', description: 'Убей 50 врагов', icon: 'award' },
  { id: 'kills_100', title: 'Машина смерти', description: 'Убей 100 врагов', icon: 'zap' },
  { id: 'explorer', title: 'Исследователь', description: 'Открой 3 зоны', icon: 'map' },
  { id: 'rich', title: 'Богач', description: 'Накопи 1000 золота', icon: 'dollar-sign' },
  { id: 'collector', title: 'Коллекционер', description: 'Получи все оружия', icon: 'package' },
  { id: 'builder', title: 'Строитель', description: 'Построй 3 здания базы', icon: 'home' },
  { id: 'companion', title: 'Лучший друг', description: 'Прокачай компаньона до 5 ур.', icon: 'heart' },
  { id: 'headshot', title: 'Снайпер', description: 'Сделай 10 хедшотов', icon: 'crosshair' },
  { id: 'stealth_kill', title: 'Тень', description: 'Тихо устрани 5 врагов', icon: 'eye-off' },
  { id: 'boss_kill', title: 'Охотник на боссов', description: 'Убей первого босса', icon: 'star' },
];

export const ZONES: Zone[] = [
  { id: 'factory', name: 'Завод', description: 'Заброшенный металлургический завод', difficulty: 1, enemies: ['marauder', 'mercenary'], unlockLevel: 1 },
  { id: 'metro', name: 'Метро', description: 'Тёмные туннели московского метро', difficulty: 2, enemies: ['mutant', 'marauder'], unlockLevel: 5 },
  { id: 'forest', name: 'Лес', description: 'Заражённый лесной массив', difficulty: 2, enemies: ['mutant', 'berserker'], unlockLevel: 8 },
  { id: 'bunker', name: 'Бункер', description: 'Секретный военный объект', difficulty: 3, enemies: ['mercenary', 'sniper'], unlockLevel: 12 },
  { id: 'airport', name: 'Аэропорт', description: 'Захваченный наёмниками аэропорт', difficulty: 4, enemies: ['mercenary', 'sniper', 'berserker'], unlockLevel: 18 },
  { id: 'lab', name: 'Лаборатория', description: 'Секретная биолаборатория', difficulty: 4, enemies: ['mutant', 'berserker'], unlockLevel: 22 },
  { id: 'city', name: 'Город', description: 'Руины Москвы 2047', difficulty: 5, enemies: ['mercenary', 'berserker', 'sniper'], unlockLevel: 28 },
  { id: 'boss', name: 'Цитадель', description: 'Логово Мегамутанта', difficulty: 6, enemies: ['mega_mutant', 'berserker'], unlockLevel: 35 },
];

export const INITIAL_AMMO: Record<WeaponId, number> = {
  pistol: 60, ak74: 90, shotgun: 24, svd: 20, rpg: 3, grenade: 6, knife: 999, flamethrower: 400,
};
