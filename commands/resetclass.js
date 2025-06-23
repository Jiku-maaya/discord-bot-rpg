// 📁 commands/resetclass.js
const { SlashCommandBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');

module.exports = {
  name: 'resetclass',
  description: 'Admin only - reset a user\'s class selection.',
  data: new SlashCommandBuilder()
    .setName('resetclass')
    .setDescription('Reset a user\'s class.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user to reset')
        .setRequired(true)),

  async slashExecute(interaction) {
    const admin = interaction.member;
    if (!admin.permissions.has('Administrator')) {
      return interaction.reply({ content: '❌ You do not have permission to use this command.', flags: 64 });
    }

    const target = interaction.options.getUser('target');
    const result = await Player.findOneAndDelete({ userId: target.id });

    if (!result) {
      return interaction.reply({ content: `⚠️ ${target.username} has not started their journey.`, flags: 64 });
    }

    return interaction.reply({ content: `✅ ${target.username}'s class has been reset. They can now use \`.start\` or \`/start\` again.`, flags: 64 });
  }
};
