const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');

module.exports = {
  name: 'weekly',
  description: 'Claim your weekly reward.',
  category: 'rpg',
  data: new SlashCommandBuilder().setName('weekly').setDescription('Claim your weekly 2000 coins!'),

  async execute(message) {
    return this.claimReward(message.author, message, 'weekly');
  },

  async slashExecute(interaction) {
    return this.claimReward(interaction.user, interaction, 'weekly');
  },

  async claimReward(user, ctx) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You must start your adventure first with `.start`.', flags: 64 });
    }

    const now = Date.now();
    const lastClaim = player.lastWeekly || 0;
    const cooldown = 7 * 24 * 60 * 60 * 1000; // 7 days
    const remaining = cooldown - (now - lastClaim);

    if (remaining > 0) {
      const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      return ctx.reply(`🕒 You already claimed your weekly. Try again in ${days}d ${hours}h ${mins}m.`);
    }

    player.coins += 2000;
    player.lastWeekly = now;
    await player.save();

    const embed = new EmbedBuilder()
      .setTitle('📅 Weekly Reward')
      .setDescription(`✅ You received **2000 coins**!\nSee you next week!`)
      .setColor('#00bfff');

    return ctx.reply({ embeds: [embed] });
  }
};
