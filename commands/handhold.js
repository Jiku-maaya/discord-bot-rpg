const { EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
  name: 'handhold',
  description: 'Send a cute anime handhold reaction',
  aliases: ['embrace'],
  category: 'action',
  async execute(message, args) {
    let target = message.mentions.users.first() || message.author;

    try {
      const res = await axios.get('https://api.waifu.pics/sfw/handhold');
      const imageUrl = res.data.url;

      const embed = new EmbedBuilder()
        .setTitle(`${message.author.username} gives ${target.username} a handhold! 🤗`)
        .setImage(imageUrl)
        .setColor('Random');

      message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      message.channel.send('❌ Could not fetch a handhold image.');
    }
  }
};
