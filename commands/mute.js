module.exports = {
  name: 'mute',
  description: 'Temporarily mutes a member for a set time.',
  category: 'moderation',
  async execute(message, args) {
    if (!message.member.permissions.has('ModerateMembers')) {
      return message.reply('❌ You do not have permission to mute members.');
    }

    const target = message.mentions.members.first();
    const time = args[1];

    if (!target) return message.reply('Please mention a valid member to mute.');
    if (!time) return message.reply('Please specify a duration (e.g. `10s`, `5m`, `1h`).');

    if (!target.moderatable) return message.reply('I cannot mute this member.');

    try {
      await target.timeout(ms(time));
      message.channel.send(`✅ ${target.user.tag} has been muted for ${time}.`);
    } catch (error) {
      console.error(error);
      message.reply('❌ Failed to mute the member.');
    }
  }
};

function ms(duration) {
  // Convert '10s', '5m', '1h' to milliseconds
  const timeValue = parseInt(duration);
  const unit = duration.replace(timeValue, '').toLowerCase();

  switch (unit) {
    case 's': return timeValue * 1000;
    case 'm': return timeValue * 60 * 1000;
    case 'h': return timeValue * 60 * 60 * 1000;
    default: return null;
  }
}
