const { PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'purge',
  description: 'Deletes a specified number of messages.',
  category: 'moderation',

  async execute(message, args) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.reply("❌ You don't have permission to use this command.");
    }

    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      return message.reply('❌ Please provide a number between 1 and 100.');
    }

    try {
      // Delete the command message itself (if desired)
      try {
        await message.delete();
      } catch (err) {
        if (err.code !== 10008) console.warn('Command message already deleted or not found.');
      }

      const messages = await message.channel.bulkDelete(amount, true);

      const reply = await message.channel.send(`🧹 Deleted ${messages.size} message(s)!`);
      setTimeout(() => {
        reply.delete().catch(err => {
          if (err.code !== 10008) console.error('Failed to delete confirmation message:', err);
        });
      }, 5000);
    } catch (error) {
      console.error('Error during purge:', error);
      message.channel.send('❌ There was an error trying to purge messages.');
    }
  }
};
