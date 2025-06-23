const { EmbedBuilder } = require('discord.js');
const Marriage = require('../schemas/marriageSchema');

module.exports = {
  name: 'divorce',
  description: 'Divorce your partner.',

  async execute(message) {
    const userId = message.author.id;
    const userMarriage = await Marriage.findOne({ userId });

    if (!userMarriage) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('💔 Divorce Failed')
            .setDescription("You're not married to anyone.")
            .setColor('#FF4C4C')
            .setFooter({ text: message.author.tag, iconURL: message.author.displayAvatarURL() })
        ]
      });
    }

    const partnerId = userMarriage.partnerId;

    await Marriage.deleteMany({
      userId: { $in: [userId, partnerId] }
    });

    const embed = new EmbedBuilder()
      .setTitle('💔 Divorce Finalized')
      .setDescription(`${message.author} has divorced <@${partnerId}>.`)
      .setColor('#FF4C4C')
      .setFooter({ text: 'Wishing you healing and self-love 💖' })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
