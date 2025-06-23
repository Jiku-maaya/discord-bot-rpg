const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const path = require('path');
const Player = require('../schemas/playerSchema');
const storeItems = require('../data/storeItems');
const Quest = require('../schemas/questSchema');

const COOLDOWN_MS = 1 * 60 * 1000; // 1 minute cooldown

module.exports = {
  name: 'work',
  description: 'Help the elf lady and earn some rewards.',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('work')
    .setDescription('Do a task to help the lady and earn coins.'),

  async execute(message) {
    return this.handleWork(message.author, message);
  },

  async slashExecute(interaction) {
    return this.handleWork(interaction.user, interaction);
  },

  async handleWork(user, ctx) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You must start your journey first using `.start`.', flags: 64 });
    }

    const now = Date.now();
    if (player.lastWorked && now - player.lastWorked < COOLDOWN_MS) {
      const minutes = Math.ceil((COOLDOWN_MS - (now - player.lastWorked)) / 60000);
      return ctx.reply({ content: `⏳ You need to rest! Try again in **${minutes} minutes**.`, flags: 64 });
    }

    // Cooldown tracking
    player.lastWorked = now;

    // Random task and dialogue
    const tasks = [
      'gathering herbs', 'carrying baskets', 'watering the garden',
      'chopping wood', 'helping with potion ingredients',
      'cleaning the workshop', 'sorting magical roots'
    ];
    const dialogues = [
      `"Thank you, traveler. My back isn't what it used to be."`,
      `"You're quite the helper today!"`,
      `"These herbs will go a long way for my potions."`,
      `"Such kindness is rare. Thank you!"`,
      `"May your journey be safe and your heart kind."`
    ];
    const task = tasks[Math.floor(Math.random() * tasks.length)];
    const dialogue = dialogues[Math.floor(Math.random() * dialogues.length)];

    // Rewards
    const coinsEarned = 15 + Math.floor(Math.random() * 11); // 15–25
    const xpEarned = 10 + Math.floor(Math.random() * 6);     // 10–15
    player.coins += coinsEarned;
    player.xp += xpEarned;

    // Track quest progress
    const questData = await Quest.findOne({ userId: user.id });
    let helperQuest, questCompleted = false;

    if (questData) {
      helperQuest = questData.quests.find(q => q.id === 'elf_helper' && !q.completed);
      if (helperQuest) {
        helperQuest.progress += 1;
        if (helperQuest.progress >= helperQuest.goal) {
          helperQuest.completed = true;
          questCompleted = true;
        }
        await questData.save();
      }
    }

    // Potion reward (15% chance)
    let gotPotion = false;
    if (Math.random() < 0.15) {
      const inventory = new Map(player.inventory || []);
      const potionId = 'p1';
      inventory.set(potionId, (inventory.get(potionId) || 0) + 1);
      player.inventory = Array.from(inventory.entries());
      gotPotion = true;
    }

    // Level-up logic
    const xpNeeded = player.level * 100;
    if (player.xp >= xpNeeded) {
      player.level++;
      player.xp -= xpNeeded;
    }

    await player.save();

    // Build response embed
    const embed = new EmbedBuilder()
      .setTitle('🧺 Work Completed')
      .setDescription(`You helped the elf lady by **${task}**!\n\nYou earned:\n✨ **${xpEarned} XP**\n💰 **${coinsEarned} Coins**`)
      .setColor('#D98880')
      .setFooter({ text: dialogue, iconURL: user.displayAvatarURL() })
      .setImage('attachment://lady.png');

    if (gotPotion) {
      const potion = storeItems.find(i => i.id === 'p1');
      embed.addFields({ name: '🎁 Bonus Reward', value: `You also received a ${potion.emoji} **${potion.name}**!` });
    }

    if (questCompleted) {
      embed.addFields({
        name: '📜 Quest Updated',
        value: `You completed the **Elf Helper** quest! Use \`/claim\` to receive your reward.`
      });
    }

    // Send image attachment
    const attachment = new AttachmentBuilder(path.join(__dirname, '../assets/lady.png'));
    return ctx.reply({ embeds: [embed], files: [attachment] });
  }
};
