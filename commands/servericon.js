const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'servericon',
  aliases: ['icon', 'guildicon'],
  description: 'Shows the server\'s icon.',
  category: 'utility',
  async execute(message) {
    const guild = message.guild;
    const icon = guild.iconURL({ dynamic: true, size: 1024 });

    if (!icon) return message.reply('❌ This server has no icon.');

    const embed = new EmbedBuilder()
      .setTitle(`🛡️ Icon of ${guild.name}`)
      .setImage(icon)
      .setColor(0x00b894)
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('PNG')
        .setStyle(ButtonStyle.Link)
        .setURL(guild.iconURL({ format: 'png', size: 1024 })),
      new ButtonBuilder()
        .setLabel('JPG')
        .setStyle(ButtonStyle.Link)
        .setURL(guild.iconURL({ format: 'jpg', size: 1024 })),
      new ButtonBuilder()
        .setLabel('GIF')
        .setStyle(ButtonStyle.Link)
        .setURL(guild.iconURL({ format: 'gif', size: 1024 }))
    );

    return message.channel.send({ embeds: [embed], components: [row] });
  }
};
