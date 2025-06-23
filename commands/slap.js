const { EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
  name: 'slap',
  description: 'Send a cute anime slap reaction',
  aliases: ['slap'],
  category: 'action',
  async execute(message, args) {
    let target = message.mentions.users.first() || message.author;

    try {
      const res = await axios.get('https://api.waifu.pics/sfw/slap');
      const imageUrl = res.data.url;

      const embed = new EmbedBuilder()
        .setTitle(`${message.author.username} gives ${target.username} a slap! 😠`)
        .setImage(imageUrl)
        .setColor('Random');

      message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      message.channel.send('❌ Could not fetch a slap image.');
    }
  }
};
