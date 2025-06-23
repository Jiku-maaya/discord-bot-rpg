const { EmbedBuilder } = require('discord.js');
const Marriage = require('../schemas/marriageSchema');

module.exports = {
  name: 'marriages',
  description: 'View all current marriages in the server',
  category: 'Other',

  async execute(message) {
    const allMarriages = await Marriage.find();

    if (!allMarriages.length) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('💔 No Marriages Found')
            .setDescription('Looks like nobody is married yet...')
            .setColor('#808080')
            .setFooter({ text: message.author.tag, iconURL: message.author.displayAvatarURL() })
        ]
      });
    }

    const shownPairs = new Set();
    const fields = [];

    for (const record of allMarriages) {
      const { userId, partnerId, marriedAt } = record;
      const pairKey = [userId, partnerId].sort().join('-');
      if (shownPairs.has(pairKey)) continue;

      shownPairs.add(pairKey);

      const [user, partner] = await Promise.all([
        message.client.users.fetch(userId).catch(() => null),
        message.client.users.fetch(partnerId).catch(() => null),
      ]);

      const formattedDate = new Date(marriedAt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: true,
      });

      fields.push({
        name: `💞 ${user?.tag || 'Unknown'} & ${partner?.tag || 'Unknown'}`,
        value: `📅 Married since: **${formattedDate}**`,
        inline: false,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('💍 Server Marriages')
      .setColor('#FF69B4')
      .addFields(fields)
      .setFooter({ text: message.author.tag, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
