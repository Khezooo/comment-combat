import { Level, Enemy, GoodComment, Player, EnemyAttack } from '@/types/game';

const createAttack = (type: Enemy['type']): EnemyAttack => {
  switch (type) {
    case 'meruem':
      return {
        name: 'Tail Devastation',
        damage: 25,
        animation: 'tail-swipe',
        description: 'Meruem strikes with his powerful tail!',
      };
    case 'shizuku':
      return {
        name: 'Blinky Vacuum',
        damage: 18,
        animation: 'vacuum-suck',
        description: 'Shizuku sucks away your energy with Blinky!',
      };
    case 'hisoka':
      return {
        name: 'Card Storm',
        damage: 22,
        animation: 'card-throw',
        description: 'Hisoka throws razor-sharp cards!',
      };
    case 'troll':
      return {
        name: 'Toxic Gas',
        damage: 12,
        animation: 'gas-emit',
        description: 'The troll emits a cloud of toxic negativity!',
      };
    default:
      return {
        name: 'Attack',
        damage: 10,
        animation: 'gas-emit',
        description: 'An attack!',
      };
  }
};

const createEnemy = (
  id: string,
  type: Enemy['type'],
  name: string,
  comment: string,
  health: number
): Enemy => ({
  id,
  type,
  name,
  comment,
  health,
  maxHealth: health,
  attack: createAttack(type),
  defeated: false,
});

const createGoodComment = (id: string, comment: string, author: string): GoodComment => ({
  id,
  comment,
  author,
});

export const initialLevels: Level[] = [
  {
    id: 1,
    type: 'story',
    author: 'creative_artist',
    avatar: '🎨',
    caption: 'Just finished my latest painting!',
    enemies: [
      createEnemy('1-1', 'troll', 'Toxic Troll', 'lol thats ugly 😂', 60),
      createEnemy('1-2', 'hisoka', 'Hisoka', 'How boring... let me spice things up ♠', 80),
    ],
    goodComments: [
      createGoodComment('g1-1', 'This is beautiful! Love the colors! 💜', 'art_lover99'),
    ],
    completed: false,
    unlocked: true,
    worldPosition: { x: 200, y: 150 },
  },
  {
    id: 2,
    type: 'post',
    author: 'fitness_journey',
    avatar: '💪',
    caption: 'Day 30 of my workout journey!',
    enemies: [
      createEnemy('2-1', 'shizuku', 'Shizuku', 'Let me clean up this mess...', 90),
      createEnemy('2-2', 'troll', 'Spam Bot', 'BUY MY DIET PILLS!!!', 50),
      createEnemy('2-3', 'meruem', 'Meruem', 'Pathetic human efforts...', 120),
    ],
    goodComments: [
      createGoodComment('g2-1', 'Amazing progress! 🔥', 'gym_buddy'),
    ],
    completed: false,
    unlocked: false,
    worldPosition: { x: 450, y: 250 },
  },
  {
    id: 3,
    type: 'story',
    author: 'new_gamer',
    avatar: '🎮',
    caption: 'Finally beat the final boss!',
    enemies: [
      createEnemy('3-1', 'hisoka', 'Hisoka', 'A worthy opponent? Show me! ♦', 100),
      createEnemy('3-2', 'meruem', 'Meruem', 'You dare challenge the king?', 150),
      createEnemy('3-3', 'shizuku', 'Shizuku', 'Time to clean house...', 85),
      createEnemy('3-4', 'troll', 'Elite Troll', 'git gud noob 💀', 70),
    ],
    goodComments: [
      createGoodComment('g3-1', 'GG! That boss is tough! 🎉', 'fellow_gamer'),
    ],
    completed: false,
    unlocked: false,
    worldPosition: { x: 650, y: 150 },
  },
];

export const initialPlayer: Player = {
  health: 150,
  maxHealth: 150,
  attackPower: 20,
  level: 1,
  xp: 0,
  xpToNext: 50,
  position: { x: 100, y: 300 },
  attacks: [
    {
      id: 'rock',
      name: 'Jajanken: Rock',
      damage: 35,
      description: 'A powerful punch charged with Nen!',
      animation: 'jajanken-rock',
    },
    {
      id: 'paper',
      name: 'Jajanken: Paper',
      damage: 25,
      description: 'An aura blast that hits from range!',
      animation: 'jajanken-paper',
    },
    {
      id: 'scissors',
      name: 'Jajanken: Scissors',
      damage: 30,
      description: 'A sharp cutting aura attack!',
      animation: 'jajanken-scissors',
    },
    {
      id: 'punch',
      name: 'Basic Punch',
      damage: 15,
      description: 'A quick basic attack.',
      animation: 'basic-punch',
    },
  ],
};
