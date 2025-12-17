export type EnemyType = 'troll' | 'spam' | 'hater';

export interface Position {
  x: number;
  y: number;
}

export interface EnemyAttack {
  name: string;
  damage: number;
  energyCost: number;
  animation: 'tail-swipe' | 'vacuum-suck' | 'card-throw';
  description: string;
}

export interface UltimateAttack {
  name: string;
  damage: number;
  animation: string;
  line: string;
  chargeRounds: number;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  name: string;
  comment: string;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  attack: EnemyAttack;
  ultimate: UltimateAttack;
  ultimateCharge: number;
  defeated: boolean;
  position?: Position;
}

export interface PlayerAttack {
  id: string;
  name: string;
  damage: number;
  energyCost: number;
  description: string;
  animation: 'jajanken-rock' | 'jajanken-paper' | 'jajanken-scissors' | 'basic-punch';
}

export interface PlayerUltimate {
  name: string;
  damage: number;
  animation: string;
  line: string;
  chargeRounds: number;
}

export interface GoodComment {
  id: string;
  comment: string;
  author: string;
}

export interface Level {
  id: number;
  type: 'story' | 'post';
  author: string;
  avatar: string;
  icon?: string;
  caption: string;
  image?: string;
  enemies: Enemy[];
  goodComments: GoodComment[];
  completed: boolean;
  unlocked: boolean;
  worldPosition: Position;
}

export interface Player {
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  attackPower: number;
  level: number;
  xp: number;
  xpToNext: number;
  position: Position;
  attacks: PlayerAttack[];
  ultimate: PlayerUltimate;
  ultimateCharge: number;
}

export interface BattleState {
  turn: 'player' | 'enemy';
  round: number;
  currentEnemyIndex: number;
  selectedAttack: PlayerAttack | null;
  animatingAttack: string | null;
  showingUltimateLine: string | null;
  chargingAttack: boolean;
  battleLog: string[];
}

export interface GameState {
  player: Player;
  levels: Level[];
  currentLevel: Level | null;
  inBattle: boolean;
  gamePhase: 'mainMenu' | 'introCutscene' | 'feed' | 'cutscene' | 'battle' | 'victory' | 'defeat';
  battleState: BattleState | null;
}
