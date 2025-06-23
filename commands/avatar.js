const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'avatar',
  aliases: ['av', 'pfp'],
  description: 'Shows the avatar of a user with download buttons.',
  category: 'utility',
  async execute(message, args) {
    let user;

    if (args.length === 0) {
      user = message.author;
    } else {
      const name = args.join(' ').toLowerCase();
      user = message.mentions.users.first();

      // Try ID
      if (!user && /^\d+$/.test(name)) {
        user = await message.client.users.fetch(name).catch(() => null);
      }

      // Try username or tag
      if (!user) {
        user = message.client.users.cache.find(
          u => u.username.toLowerCase() === name || u.tag.toLowerCase() === name
        );
      }

      if (!user) {
        return message.reply('❌ User not found.');
      }
    }

    const avatarURL = user.displayAvatarURL({ dynamic: true, size: 1024 });

    const embed = new EmbedBuilder()
      .setTitle(`🖼️ Avatar of ${user.tag}`)
      .setImage(avatarURL)
      .setColor(0x00aeff)
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('PNG')
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ format: 'png', size: 1024 })),
      new ButtonBuilder()
        .setLabel('JPG')
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ format: 'jpg', size: 1024 })),
      new ButtonBuilder()
        .setLabel('GIF')
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ format: 'gif', size: 1024 }))
    );

    return message.channel.send({ embeds: [embed], components: [row] });
  },
};
