module.exports = {
  name: 'kick',
  description: 'Kicks a user.',
  category: 'moderation',
  async execute(message, args) {
    if (!message.member.permissions.has('KickMembers')) return message.reply('❌ You lack permissions.');
    const member = message.mentions.members.first();
    if (!member) return message.reply('Mention a valid member.');

    try {
      await member.kick();
      message.channel.send(`${member.user.tag} has been kicked.`);
    } catch (err) {
      console.error(err);
      message.reply('❌ Failed to kick the user.');
    }
  },
};
