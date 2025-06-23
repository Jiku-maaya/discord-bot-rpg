module.exports = {
  name: 'unban',
  description: 'Unbans a user by their user ID.',
  category: 'moderation',
  async execute(message, args) {
    if (!message.member.permissions.has('BanMembers')) {
      return message.reply('❌ You don\'t have permission to unban members.');
    }

    const userId = args[0];
    if (!userId) return message.reply('Please provide the ID of the user to unban.');

    try {
      const bannedUsers = await message.guild.bans.fetch();
      const bannedUser = bannedUsers.get(userId);

      if (!bannedUser) {
        return message.reply('⚠️ This user is not banned.');
      }

      await message.guild.members.unban(userId);
      message.channel.send(`✅ Successfully unbanned <@${userId}>`);
    } catch (error) {
      console.error(error);
      message.reply('❌ Failed to unban the user.');
    }
  }
};
