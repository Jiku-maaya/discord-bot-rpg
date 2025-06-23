module.exports = {
  name: 'unmute',
  description: 'Removes timeout from a member (unmutes them).',
  category: 'moderation',
  async execute(message, args) {
    if (!message.member.permissions.has('ModerateMembers')) {
      return message.reply('❌ You do not have permission to unmute members.');
    }

    const target = message.mentions.members.first();
    if (!target) return message.reply('Please mention a valid member to unmute.');

    try {
      if (!target.communicationDisabledUntil) {
        return message.reply('⚠️ This member is not muted.');
      }

      await target.timeout(null); // Remove timeout
      message.channel.send(`✅ ${target.user.tag} has been unmuted.`);
    } catch (error) {
      console.error(error);
      message.reply('❌ Failed to unmute the member.');
    }
  }
};
