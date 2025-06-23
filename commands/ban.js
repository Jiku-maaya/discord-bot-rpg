module.exports = {
  name: 'ban',
  description: 'Bans a user.',
  category: 'moderation',
  async execute(message, args) {
    if (!message.member.permissions.has('BanMembers')) return message.reply('❌ You lack permissions.');
    const member = message.mentions.members.first();
    if (!member) return message.reply('Mention a valid member.');

    try {
      await member.ban();
      message.channel.send(`${member.user.tag} has been banned.`);
    } catch (err) {
      console.error(err);
      message.reply('❌ Failed to ban the user.');
    }
  },
};
