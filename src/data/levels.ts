import { Level, Enemy, GoodComment, Player, EnemyAttack, UltimateAttack } from '@/types/game';
import hisokaIcon from '@/assets/level-icons/hisoka-icon.jpeg';
import meruemIcon from '@/assets/level-icons/meruem-icon.jpeg';
import shizukuIcon from '@/assets/level-icons/shizuku-icon.jpeg';
import gymPixelart from '@/assets/level-images/gym-pixelart.jpeg';

const createAttack = (type: Enemy['type']): EnemyAttack => {
  switch (type) {
    case 'hater': // Meruem
      return {
        name: 'Tail Devastation',
        damage: 20,
        energyCost: 15,
        animation: 'tail-swipe',
        description: 'Strikes with a powerful tail whip!',
      };
    case 'spam': // Shizuku
      return {
        name: 'Blinky Vacuum',
        damage: 15,
        energyCost: 12,
        animation: 'vacuum-suck',
        description: 'Sucks away your energy with Blinky!',
      };
    case 'troll': // Hisoka
      return {
        name: 'Card Storm',
        damage: 18,
        energyCost: 10,
        animation: 'card-throw',
        description: 'Throws razor-sharp playing cards!',
      };
    default:
      return {
        name: 'Attack',
        damage: 10,
        energyCost: 5,
        animation: 'card-throw',
        description: 'An attack!',
      };
  }
};

const createUltimate = (type: Enemy['type']): UltimateAttack => {
  switch (type) {
    case 'hater': // Meruem
      return {
        name: 'King\'s Wrath',
        damage: 50,
        animation: 'ultimate-tail',
        line: '"Kneel before the King of Ants!"',
        chargeRounds: 5,
      };
    case 'spam': // Shizuku
      return {
        name: 'Blinky Devour',
        damage: 40,
        animation: 'ultimate-vacuum',
        line: '"Blinky... consume everything!"',
        chargeRounds: 5,
      };
    case 'troll': // Hisoka
      return {
        name: 'Bungee Gum Finale',
        damage: 45,
        animation: 'ultimate-cards',
        line: '"Bungee Gum has the properties of both rubber AND gum~ ♠"',
        chargeRounds: 5,
      };
    default:
      return {
        name: 'Ultimate',
        damage: 30,
        animation: 'ultimate-generic',
        line: '"Ultimate attack!"',
        chargeRounds: 5,
      };
  }
};

const createEnemy = (
  id: string,
  type: Enemy['type'],
  name: string,
  comment: string,
  health: number,
  levelScaling: number = 1
): Enemy => ({
  id,
  type,
  name,
  comment,
  health: Math.floor(health * (1 + levelScaling * 0.1)), // Enemies scale slower
  maxHealth: Math.floor(health * (1 + levelScaling * 0.1)),
  energy: 50,
  maxEnergy: 50,
  attack: createAttack(type),
  ultimate: createUltimate(type),
  ultimateCharge: 0,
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
    icon: hisokaIcon,
    caption: 'Just finished my latest painting!',
    enemies: [
      createEnemy('1-1', 'troll', 'Troll', 'lol thats ugly 😂 ♠', 70, 1),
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
    icon: shizukuIcon,
    image: gymPixelart,
    caption: 'Day 30 of my workout journey!',
    enemies: [
      createEnemy('2-1', 'spam', 'Spam', 'Let me clean up your progress...', 80, 1),
      createEnemy('2-2', 'troll', 'Troll', 'Nice try but still weak ♦', 75, 1),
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
    icon: meruemIcon,
    caption: 'Finally beat the final boss!',
    enemies: [
      createEnemy('3-1', 'troll', 'Troll', 'Show me what you got! ♣', 90, 2),
      createEnemy('3-2', 'hater', 'Hater', 'Pathetic human achievements...', 120, 2),
      createEnemy('3-3', 'spam', 'Spam', 'Time to vacuum your joy...', 85, 2),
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
  health: 200,
  maxHealth: 200,
  energy: 100,
  maxEnergy: 100,
  attackPower: 25,
  level: 1,
  xp: 0,
  xpToNext: 50,
  position: { x: 100, y: 300 },
  ultimateCharge: 0,
  ultimate: {
    name: 'Jajanken: MAX POWER',
    damage: 80,
    animation: 'ultimate-jajanken',
    line: '"First comes rock... JAJANKEN!!!"',
    chargeRounds: 3,
  },
  attacks: [
    {
      id: 'rock',
      name: 'Rock',
      damage: 40,
      energyCost: 35,
      description: 'A powerful Nen-charged punch!',
      animation: 'jajanken-rock',
    },
    {
      id: 'paper',
      name: 'Paper',
      damage: 30,
      energyCost: 28,
      description: 'An aura projectile blast!',
      animation: 'jajanken-paper',
    },
    {
      id: 'scissors',
      name: 'Scissors',
      damage: 35,
      energyCost: 32,
      description: 'A sharp cutting aura blade!',
      animation: 'jajanken-scissors',
    },
    {
      id: 'punch',
      name: 'Punch',
      damage: 15,
      energyCost: 8,
      description: 'A quick basic attack.',
      animation: 'basic-punch',
    },
  ],
};
