const { SlashCommandBuilder } = require('discord.js');
const AFK = require('../schemas/afkSchema');

module.exports = {
  name: 'afk',
  description: 'Set your AFK status.',
  aliases: [],
  category: 'utinity',

  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Set your AFK status.')
    .addStringOption(option =>
      option.setName('reason').setDescription('Reason for AFK').setRequired(false)
    ),
  async execute(messageOrInteraction, argsOrClient, clientIfSlash) {
    const isSlash = messageOrInteraction.commandId !== undefined;
    const user = isSlash ? messageOrInteraction.user : messageOrInteraction.author;
    const reason = isSlash
      ? messageOrInteraction.options.getString('reason') || 'AFK'
      : argsOrClient.join(' ') || 'AFK';

    await AFK.findOneAndUpdate(
      { userId: user.id },
      { reason },
      { upsert: true, new: true }
    );

    try {
      const member = isSlash ? messageOrInteraction.member : messageOrInteraction.member;
      if (member.manageable && !member.nickname?.startsWith('[AFK]')) {
        await member.setNickname(`[AFK] ${member.displayName}`);
      }
    } catch (err) {
      console.error('❌ Failed to set AFK nickname:', err.message);
    }

    const replyText = `✅ ${user.username}, I have set your AFK: ${reason}`;
    if (isSlash) {
      await messageOrInteraction.reply({ content: replyText, flags: 1 << 6 });
    } else {
      await messageOrInteraction.reply(replyText);
    }
  },
};
