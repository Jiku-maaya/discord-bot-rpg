// commands/seasonal.js
const { EmbedBuilder } = require('discord.js');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

module.exports = {
  name: 'seasonal',
  description: 'Lists top seasonal anime',
  category: 'anime',

  async execute(message) {
    const res = await fetch(`https://api.jikan.moe/v4/seasons/now`);
    const data = await res.json();

    if (!data.data || data.data.length === 0) return message.reply('No seasonal anime found.');

    const top5 = data.data.slice(0, 5);
    const embed = new EmbedBuilder()
      .setTitle('🌸 Current Seasonal Anime')
      .setColor('#FFA07A');

    top5.forEach(anime => {
      embed.addFields({
        name: anime.title,
        value: `[More Info](${anime.url}) | Score: ${anime.score || 'N/A'}`
      });
    });

    message.channel.send({ embeds: [embed] });
  },
};
