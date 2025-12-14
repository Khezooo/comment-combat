import { Level, Enemy, GoodComment } from '@/types/game';

const createEnemy = (
  id: string,
  type: Enemy['type'],
  comment: string,
  health: number,
  damage: number
): Enemy => ({
  id,
  type,
  comment,
  health,
  maxHealth: health,
  damage,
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
    caption: 'Just finished my latest painting! What do you think?',
    enemies: [
      createEnemy('1-1', 'troll', 'lol thats ugly 😂', 30, 5),
      createEnemy('1-2', 'hate', 'you call this art? pathetic', 25, 8),
    ],
    goodComments: [
      createGoodComment('g1-1', 'This is beautiful! Love the colors! 💜', 'art_lover99'),
      createGoodComment('g1-2', 'Keep creating, you have real talent!', 'positive_pete'),
    ],
    completed: false,
    unlocked: true,
  },
  {
    id: 2,
    type: 'post',
    author: 'fitness_journey',
    avatar: '💪',
    caption: 'Day 30 of my workout journey. Small progress is still progress!',
    enemies: [
      createEnemy('2-1', 'spam', 'BUY MY DIET PILLS NOW!!!', 20, 3),
      createEnemy('2-2', 'bully', 'you still look the same lmao give up', 35, 10),
      createEnemy('2-3', 'troll', 'nobody cares about your gym selfies', 25, 6),
    ],
    goodComments: [
      createGoodComment('g2-1', 'Amazing progress! You inspire me! 🔥', 'gym_buddy'),
    ],
    completed: false,
    unlocked: false,
  },
  {
    id: 3,
    type: 'story',
    author: 'new_gamer',
    avatar: '🎮',
    caption: 'Finally beat the final boss! Been trying for weeks!',
    enemies: [
      createEnemy('3-1', 'hate', 'thats easy mode lol noob', 40, 12),
      createEnemy('3-2', 'troll', 'imagine being bad at a video game 💀', 30, 8),
      createEnemy('3-3', 'bully', 'stick to mobile games kid', 45, 15),
    ],
    goodComments: [
      createGoodComment('g3-1', 'GG! That boss is tough! 🎉', 'fellow_gamer'),
      createGoodComment('g3-2', 'Congrats! Which build did you use?', 'strategy_fan'),
    ],
    completed: false,
    unlocked: false,
  },
  {
    id: 4,
    type: 'post',
    author: 'home_chef',
    avatar: '👨‍🍳',
    caption: 'Made my grandma\'s recipe from scratch. Missing her today.',
    enemies: [
      createEnemy('4-1', 'troll', 'looks like dog food 🤢', 35, 10),
      createEnemy('4-2', 'hate', 'why are you posting sad stuff nobody wants that', 30, 8),
      createEnemy('4-3', 'spam', 'CHECK OUT MY COOKING CHANNEL!!!', 20, 5),
      createEnemy('4-4', 'bully', 'your grandma probably cooked better than this mess', 50, 18),
    ],
    goodComments: [
      createGoodComment('g4-1', 'This looks delicious! Grandma would be proud 💕', 'foodie_friend'),
      createGoodComment('g4-2', 'Can you share the recipe?', 'aspiring_cook'),
    ],
    completed: false,
    unlocked: false,
  },
  {
    id: 5,
    type: 'story',
    author: 'young_musician',
    avatar: '🎸',
    caption: 'My first original song! Be gentle, I\'m still learning.',
    enemies: [
      createEnemy('5-1', 'hate', 'this is literally the worst thing ive ever heard', 45, 15),
      createEnemy('5-2', 'troll', 'my ears are bleeding 😂😂😂', 35, 10),
      createEnemy('5-3', 'bully', 'dont quit your day job... oh wait you probably dont have one', 55, 20),
      createEnemy('5-4', 'spam', 'I CAN MAKE YOU FAMOUS FOR $$$', 25, 5),
      createEnemy('5-5', 'hate', 'delete this garbage immediately', 40, 12),
    ],
    goodComments: [
      createGoodComment('g5-1', 'I love the melody! Keep it up! 🎵', 'music_supporter'),
      createGoodComment('g5-2', 'Your voice is unique in the best way!', 'indie_fan'),
      createGoodComment('g5-3', 'This gave me chills! So emotional!', 'proud_listener'),
    ],
    completed: false,
    unlocked: false,
  },
];

export const initialPlayer = {
  health: 100,
  maxHealth: 100,
  attackPower: 15,
  level: 1,
  xp: 0,
  xpToNext: 50,
};
