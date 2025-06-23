const { EmbedBuilder } = require('discord.js');
const fetch = require('node-fetch');

module.exports = {
  name: 'punch',
  description: 'Punch another user with an anime reaction.',
  category: 'action',
  async execute(message, args) {
    const user = message.mentions.users.first();
    if (!user) return message.reply('Mention someone to punch!');

    const response = await fetch('https://api.waifu.pics/sfw/punch');
    const data = await response.json();

    const embed = new EmbedBuilder()
      .setColor('DarkRed')
      .setDescription(`👊 ${message.author} punched ${user}!`)
      .setImage(data.url);

    message.channel.send({ embeds: [embed] });
  }
};
