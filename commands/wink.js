const { EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
  name: 'wink',
  description: 'Send a cute anime wink reaction',
  aliases: ['embrace'],
  category: 'action',
  async execute(message, args) {
    let target = message.mentions.users.first() || message.author;

    try {
      const res = await axios.get('https://api.waifu.pics/sfw/wink');
      const imageUrl = res.data.url;

      const embed = new EmbedBuilder()
        .setTitle(`${message.author.username} gives ${target.username} a wink! 🤗`)
        .setImage(imageUrl)
        .setColor('Random');

      message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      message.channel.send('❌ Could not fetch a wink image.');
    }
  }
};
