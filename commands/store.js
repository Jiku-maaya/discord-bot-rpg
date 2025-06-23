// 📁 commands/store.js
const { EmbedBuilder, SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder } = require('discord.js');
const storeItems = require('../data/storeItems');
const path = require('path');
const { aliases } = require('./poke');

module.exports = {
  name: 'store',
  description: 'View the RPG item store.',
  category: 'rpg',
  aliases: ['shop'],
  data: new SlashCommandBuilder()
    .setName('store')
    .setDescription('Browse items available for purchase.'),

  async execute(message) {
    return this.sendStore(message);
  },

  async slashExecute(interaction) {
    return this.sendStore(interaction);
  },

  async sendStore(ctx) {
    const user = ctx.user || ctx.author;
    const itemsPerPage = 3;
    const itemPages = [];

    for (let i = 0; i < storeItems.length; i += itemsPerPage) {
      itemPages.push(storeItems.slice(i, i + itemsPerPage));
    }

    const storeImagePath = path.join(__dirname, '../assets/store.png');
    const storeAttachment = new AttachmentBuilder(storeImagePath);

    const introEmbed = new EmbedBuilder()
      .setTitle('🏪 Welcome to the coin Store')
      .setDescription('Browse and purchase useful items for your journey!')
      .setImage('attachment://store.png')
      .setColor('#FFD700')
      .setFooter({ text: `Click the button below to view the store.`, iconURL: user.displayAvatarURL() });

    const nextButton = new ButtonBuilder()
      .setCustomId('store_next')
      .setLabel('➡️ Browse Items')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder().addComponents(nextButton);

    const replyMethod = ctx.reply || ctx.followUp;
    const response = await replyMethod.call(ctx, {
      embeds: [introEmbed],
      files: [storeAttachment],
      components: [row]
    });

    const collector = response.createMessageComponentCollector({
      filter: i => i.user.id === user.id,
      time: 30000
    });

    let currentPage = 0;

    collector.on('collect', async i => {
      if (i.customId === 'store_next' || i.customId === 'store_prev' || i.customId === 'store_forward') {
        if (i.customId === 'store_forward') currentPage++;
        if (i.customId === 'store_prev') currentPage--;
        if (i.customId === 'store_next') currentPage = 0;

        currentPage = Math.max(0, Math.min(currentPage, itemPages.length - 1));

        const embed = new EmbedBuilder()
          .setTitle('🛒 coin Store')
          .setDescription('Use `.buy <itemID>` or `/buy itemid:` to purchase.')
          .setColor('#FFD700')
          .setFooter({ text: `Page ${currentPage + 1} of ${itemPages.length}` });

        itemPages[currentPage].forEach(item => {
          embed.addFields({
            name: `${item.emoji} ${item.name} — ${item.price} 🪙` + (item.rarity ? ` (${item.rarity})` : ''),
            value: `**ID:** \`${item.id}\`
${item.description}`
          });
        });

        const backBtn = new ButtonBuilder()
          .setCustomId('store_prev')
          .setLabel('⬅️')
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(currentPage === 0);

        const fwdBtn = new ButtonBuilder()
          .setCustomId('store_forward')
          .setLabel('➡️')
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(currentPage === itemPages.length - 1);

        const navRow = new ActionRowBuilder().addComponents(backBtn, fwdBtn);

        await i.update({ embeds: [embed], components: [navRow], files: [] });
      }
    });
  }
};
