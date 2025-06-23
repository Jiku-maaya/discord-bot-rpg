const { EmbedBuilder } = require('discord.js');
const Marriage = require('../schemas/marriageSchema');

module.exports = {
  name: 'mystatus',
  description: 'Shows your marriage status',
  category: 'Other',

  async execute(message) {
    const userId = message.author.id;

    const marriage = await Marriage.findOne({ userId });
    if (!marriage || !marriage.partnerId) {
      return message.reply('💔 You are not married to anyone.');
    }

    try {
      const partnerUser = await message.client.users.fetch(marriage.partnerId);
      const marriedAtFormatted = new Date(marriage.marriedAt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: true,
      });

      const embed = new EmbedBuilder()
        .setTitle('💍 Marriage Status')
        .setColor('#FF69B4')
        .addFields(
          { name: 'You are married to', value: `${partnerUser.tag}`, inline: false },
          { name: '📅 Since', value: marriedAtFormatted, inline: false }
        )
        .setFooter({ text: message.author.tag, iconURL: message.author.displayAvatarURL() });

      message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('❌ Failed to fetch partner user:', err);
      message.reply('❌ Failed to fetch your partner. They might have left Discord or blocked the bot.');
    }
  },
};
