export type EnemyType = 'meruem' | 'shizuku' | 'hisoka' | 'troll';

export interface Position {
  x: number;
  y: number;
}

export interface EnemyAttack {
  name: string;
  damage: number;
  animation: 'tail-swipe' | 'vacuum-suck' | 'card-throw' | 'gas-emit' | 'clone';
  description: string;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  name: string;
  comment: string;
  health: number;
  maxHealth: number;
  attack: EnemyAttack;
  defeated: boolean;
  position?: Position;
}

export interface PlayerAttack {
  id: string;
  name: string;
  damage: number;
  description: string;
  animation: 'jajanken-rock' | 'jajanken-paper' | 'jajanken-scissors' | 'basic-punch';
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
  attackPower: number;
  level: number;
  xp: number;
  xpToNext: number;
  position: Position;
  attacks: PlayerAttack[];
}

export interface BattleState {
  turn: 'player' | 'enemy';
  currentEnemyIndex: number;
  selectedAttack: PlayerAttack | null;
  animatingAttack: string | null;
  battleLog: string[];
}

export interface GameState {
  player: Player;
  levels: Level[];
  currentLevel: Level | null;
  inBattle: boolean;
  gamePhase: 'world' | 'cutscene' | 'battle' | 'victory' | 'defeat';
  battleState: BattleState | null;
}
