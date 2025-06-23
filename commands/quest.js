const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Quest = require('../schemas/questSchema');

module.exports = {
  name: 'quest',
  description: 'View your current RPG quests',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('quest')
    .setDescription('View your current RPG quests'),

  async execute(message) {
    return this.handleQuest(message.author, message);
  },

  async slashExecute(interaction) {
    return this.handleQuest(interaction.user, interaction);
  },

  async handleQuest(user, ctx) {
    const questData = await Quest.findOne({ userId: user.id });
    if (!questData || questData.quests.length === 0) {
      return ctx.reply({
        content: '📭 You don’t have any active quests! New quests arrive daily.',
        ephemeral: true,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('📜 Your Quests')
      .setColor('#ffcc00');

    for (const q of questData.quests) {
      const status = q.claimed
        ? '✅ Claimed'
        : q.completed
        ? '🎉 Completed - Use `/claim`'
        : `🛠️ Progress: ${q.progress}/${q.goal}`;
      embed.addFields({ name: `• ${formatQuestId(q.id)}`, value: status, inline: false });
    }

    return ctx.reply({ embeds: [embed] });
  }
};

function formatQuestId(id) {
  return id
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
}
