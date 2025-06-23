const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');
const storeItems = require('../data/storeItems');
const path = require('path');

module.exports = {
  name: 'inventory',
  description: 'View your collected items.',
  category: 'rpg',
  aliases: ['inv', 'bag'],
  data: new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('Check your item bag.'),

  async execute(message) {
    return this.sendInventory(message.author, message);
  },

  async slashExecute(interaction) {
    return this.sendInventory(interaction.user, interaction);
  },

  async sendInventory(user, ctx) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You have not started your journey yet. Use `.start` to begin.', flags: 64 });
    }

    const inventory = player.inventory || new Map();
    const itemEntries = Array.from(inventory.entries());

    // ✅ Add coinbag image
    const imagePath = path.join(__dirname, '../assets/coinbag.png');
    const coinAttachment = new AttachmentBuilder(imagePath);

    const embed = new EmbedBuilder()
      .setTitle(`🎒 ${user.username}'s Inventory`)
      .setColor(itemEntries.length ? '#ffcc66' : '#ff4d4d')
      .setThumbnail('attachment://coinbag.png'); // ✅ Show the thumbnail

    if (!itemEntries.length) {
      embed.setDescription('Your inventory is currently empty.');
    } else {
      for (const [itemId, quantity] of itemEntries) {
        const item = storeItems.find(i => i.id === itemId);
        if (item) {
          embed.addFields({
            name: `${item.emoji} ${item.name}`,
            value: `Quantity: \`${quantity}\` — ${item.rarity || 'Common'}`,
            inline: true
          });
        }
      }
    }

    return ctx.reply({ embeds: [embed], files: [coinAttachment] }); // ✅ Send the file
  }
};
