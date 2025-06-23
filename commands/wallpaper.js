
const { EmbedBuilder } = require('discord.js');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

module.exports = {
  name: 'wallpaper',
  description: 'Sends a random anime wallpaper',
  category: 'anime',

  async execute(message) {
    const res = await fetch('https://api.waifu.pics/sfw/waifu');
    const data = await res.json();

    const embed = new EmbedBuilder()
      .setTitle('✨ Random Anime Wallpaper')
      .setImage(data.url)
      .setColor('#ADD8E6');

    message.channel.send({ embeds: [embed] });
  },
};
