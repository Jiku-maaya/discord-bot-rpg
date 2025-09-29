const { AttachmentBuilder, SlashCommandBuilder } = require('discord.js');
const generateProfileImage = require('../utils/generateProfileImage');
const Player = require('../schemas/playerSchema');

module.exports = {
  name: 'profile',
  description: 'Show your RPG profile.',
  category: 'rpg',
  aliases: [],

  // Prefix-based command: .profile
  async execute(message) {
    const player = await Player.findOne({ userId: message.author.id });
    if (!player) return message.reply("You haven't started your journey yet! Use `.start` to begin.");

    const image = await generateProfileImage(player, message.author);
    message.reply({ files: [image] });
  },

  // Slash command builder with optional user argument
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Show your RPG profile.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('View someone else\'s profile')
        .setRequired(false)
    ),

  // Slash command logic
  async run(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;

    const player = await Player.findOne({ userId: targetUser.id });
    if (!player) {
      return interaction.reply({
        content: targetUser.id === interaction.user.id
          ? "You haven't started your journey yet! Use `/start` to begin."
          : `${targetUser.username} hasn't started their journey yet.`,
        ephemeral: true
      });
    }

    const image = await generateProfileImage(player, targetUser);
    await interaction.reply({ files: [image] });
  }
};

