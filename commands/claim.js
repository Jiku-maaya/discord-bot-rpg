const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');
const Quest = require('../schemas/questSchema');

module.exports = {
  name: 'claim',
  description: 'Claim your completed quest rewards.',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('claim')
    .setDescription('Claim completed quest rewards'),

  async execute(message) {
    return this.handleClaim(message.author, message, false);
  },

  async slashExecute(interaction) {
    return this.handleClaim(interaction.user, interaction, true);
  },

  async handleClaim(user, ctx, isSlash = false) {
    const player = await Player.findOne({ userId: user.id });
    const questData = await Quest.findOne({ userId: user.id });

    if (!player || !questData) {
      const reply = { content: '❌ You don’t have any completed quests to claim.', flags: 64 };
      return isSlash ? ctx.reply(reply) : ctx.reply(reply);
    }

    const claimedRewards = [];
    const inventory = new Map(player.inventory || []);

    for (const quest of questData.quests) {
      if (quest.completed && !quest.claimed) {
        quest.claimed = true;

        if (quest.reward?.coins) player.coins += quest.reward.coins;
        if (quest.reward?.xp) player.xp += quest.reward.xp;

        const itemId = quest.reward?.item;
        if (itemId && typeof itemId === 'string') {
          const qty = inventory.get(itemId) || 0;
          inventory.set(itemId, qty + 1);
        }

        claimedRewards.push(quest.id);
      }
    }

    player.inventory = Array.from(inventory.entries());

    await questData.save();
    await player.save();

    if (claimedRewards.length === 0) {
      const reply = { content: '📭 You have no unclaimed completed quests.', flags: 64 };
      return isSlash ? ctx.reply(reply) : ctx.reply(reply);
    }

    const embed = new EmbedBuilder()
      .setTitle('🎁 Quest Rewards Claimed!')
      .setColor('#00cc99')
      .setDescription(
        claimedRewards.map(id => `• **${id.replace(/_/g, ' ').toUpperCase()}**`).join('\n')
      );

    return ctx.reply({ embeds: [embed], flags: 64 });
  }
};
