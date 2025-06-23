const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'banner',
  aliases: ['userbanner', 'ub'],
  description: 'Shows a user\'s banner image.',
  category: 'utility',
  async execute(message, args) {
    let user = message.mentions.users.first() || message.author;

    try {
      user = await message.client.users.fetch(user.id, { force: true });
    } catch {
      return message.reply('❌ Could not fetch user.');
    }

    const bannerURL = user.bannerURL({ dynamic: true, size: 1024 });

    if (!bannerURL) return message.reply('❌ This user does not have a banner.');

    const embed = new EmbedBuilder()
      .setTitle(`🏳️ Banner of ${user.tag}`)
      .setImage(bannerURL)
      .setColor(0xff69b4)
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('PNG')
        .setStyle(ButtonStyle.Link)
        .setURL(user.bannerURL({ format: 'png', size: 1024 })),
      new ButtonBuilder()
        .setLabel('JPG')
        .setStyle(ButtonStyle.Link)
        .setURL(user.bannerURL({ format: 'jpg', size: 1024 })),
      new ButtonBuilder()
        .setLabel('GIF')
        .setStyle(ButtonStyle.Link)
        .setURL(user.bannerURL({ format: 'gif', size: 1024 }))
    );

    return message.channel.send({ embeds: [embed], components: [row] });
  }
};
