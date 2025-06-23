const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');

module.exports = {
  name: 'ascend',
  description: 'Ascend your hero once you reach level 10. Boosts your stats!',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('ascend')
    .setDescription('Ascend your hero and unlock new powers.'),

  async execute(message) {
    return this.handleAscend(message.author, message);
  },

  async slashExecute(interaction) {
    return this.handleAscend(interaction.user, interaction);
  },

  async handleAscend(user, ctx) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You must start your journey first using `.start`.', flags: 64 });
    }

    if (player.level < 10) {
      return ctx.reply({ content: '⚠️ You need to be level 10 or higher to ascend.', flags: 64 });
    }

    if (player.ascended) {
      return ctx.reply({ content: '🔒 You have already ascended.', flags: 64 });
    }

    // Apply 20% stat boost
    player.stats.health = Math.round(player.stats.health * 1.2);
    player.stats.power = Math.round(player.stats.power * 1.2);
    player.stats.defense = Math.round(player.stats.defense * 1.2);

    // Reset XP, mark ascended
    player.xp = 0;
    player.ascended = true;
    player.currentHP = player.stats.health;

    await player.save();

    const embed = new EmbedBuilder()
      .setTitle('🌀 Ascension Complete')
      .setDescription(`Congratulations, ${user.username}! You’ve ascended and unlocked greater power!`)
      .addFields(
        { name: '❤️ Health', value: `${player.stats.health}`, inline: true },
        { name: '🗡️ Power', value: `${player.stats.power}`, inline: true },
        { name: '🛡️ Defense', value: `${player.stats.defense}`, inline: true }
      )
      .setColor('#8e44ad');

    return ctx.reply({ embeds: [embed] });
  }
};
