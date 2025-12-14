export type EnemyType = 'troll' | 'hate' | 'spam' | 'bully';

export interface Enemy {
  id: string;
  type: EnemyType;
  comment: string;
  health: number;
  maxHealth: number;
  damage: number;
  defeated: boolean;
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
}

export interface Player {
  health: number;
  maxHealth: number;
  attackPower: number;
  level: number;
  xp: number;
  xpToNext: number;
}

export interface GameState {
  player: Player;
  levels: Level[];
  currentLevel: Level | null;
  inBattle: boolean;
  gamePhase: 'feed' | 'battle' | 'victory' | 'defeat';
}
