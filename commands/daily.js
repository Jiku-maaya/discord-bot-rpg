const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');

module.exports = {
  name: 'daily',
  description: 'Claim your daily reward.',
  category: 'rpg',
  data: new SlashCommandBuilder().setName('daily').setDescription('Claim your daily 200 coins!'),

  async execute(message) {
    return this.claimReward(message.author, message, 'daily');
  },

  async slashExecute(interaction) {
    return this.claimReward(interaction.user, interaction, 'daily');
  },

  async claimReward(user, ctx, type) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You must start your adventure first with `.start`.', flags: 64 });
    }

    const now = Date.now();
    const lastClaim = player.lastDaily || 0;
    const cooldown = 24 * 60 * 60 * 1000; // 24 hours
    const remaining = cooldown - (now - lastClaim);

    if (remaining > 0) {
      const hours = Math.floor(remaining / 3600000);
      const mins = Math.floor((remaining % 3600000) / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      return ctx.reply(`🕒 You already claimed your daily. Try again in ${hours}h ${mins}m ${secs}s.`);
    }

    player.coins += 200;
    player.lastDaily = now;
    await player.save();

    const embed = new EmbedBuilder()
      .setTitle('🗓️ Daily Reward')
      .setDescription(`✅ You received **200 coins**!\nCome back tomorrow for more.`)
      .setColor('#FFD700');

    return ctx.reply({ embeds: [embed] });
  }
};
