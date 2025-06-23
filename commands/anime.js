const { EmbedBuilder } = require('discord.js');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

module.exports = {
  name: 'anime',
  description: 'Searches for anime information',
  category: 'anime',

  async execute(message, args) {
    const query = args.join(' ');
    if (!query) return message.reply('Please provide the name of an anime.');

    const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=1`);
    const data = await res.json();

    if (!data.data || data.data.length === 0) return message.reply('Anime not found.');

    const anime = data.data[0];

    const embed = new EmbedBuilder()
      .setTitle(anime.title)
      .setURL(anime.url)
      .setDescription(anime.synopsis || 'No description available.')
      .setImage(anime.images.jpg.large_image_url)
      .addFields(
        { name: 'Episodes', value: `${anime.episodes || 'N/A'}`, inline: true },
        { name: 'Score', value: `${anime.score || 'N/A'}`, inline: true },
        { name: 'Status', value: anime.status, inline: true }
      )
      .setColor('#FFB6C1');

    message.channel.send({ embeds: [embed] });
  },
};
