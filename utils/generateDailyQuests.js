// utils/generateDailyQuests.js
const Quest = require('../schemas/questSchema');

async function generateDailyQuests(userId) {
  const dailyQuests = [
    {
      id: 'goblin_slayer',
      type: 'daily',
      progress: 0,
      goal: 5,
      completed: false,
      claimed: false,
      reward: {
        coins: 100,
        xp: 50,
        item: {
          id: 'p1', // Must match your item ID from storeItems
          name: 'Healing Potion',
          emoji: '🧪',
          qty: 1
        }
      }
    },
    {
      id: 'slime_slayer',
      type: 'daily',
      progress: 0,
      goal: 3,
      completed: false,
      claimed: false,
      reward: {
        coins: 75,
        xp: 30
      }
    },
    {
      id: 'elf_helper',
      type: 'daily',
      progress: 0,
      goal: 3,
      completed: false,
      claimed: false,
      reward: {
        coins: 60,
        xp: 25
      }
    }
  ];

  await Quest.findOneAndUpdate(
    { userId },
    { userId, quests: dailyQuests },
    { upsert: true, new: true }
  );
}

module.exports = generateDailyQuests;
