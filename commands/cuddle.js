const { EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
  name: 'cuddle',
  description: 'Send a cute anime cuddle reaction',
  aliases: ['embrace'],
  category: 'action',
  async execute(message, args) {
    let target = message.mentions.users.first() || message.author;

    try {
      const res = await axios.get('https://api.waifu.pics/sfw/cuddle');
      const imageUrl = res.data.url;

      const embed = new EmbedBuilder()
        .setTitle(`${message.author.username} gives ${target.username} a cuddle! 🤗`)
        .setImage(imageUrl)
        .setColor('Random');

      message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      message.channel.send('❌ Could not fetch a cuddle image.');
    }
  }
};
