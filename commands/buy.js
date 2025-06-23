const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');
const storeItems = require('../data/storeItems');

module.exports = {
  name: 'buy',
  description: 'Buy an item from the Stardust Store',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('buy')
    .setDescription('Purchase an item from the store')
    .addStringOption(option =>
      option.setName('itemid')
        .setDescription('The ID of the item to buy')
        .setRequired(true)
    ),

  async execute(message, args) {
    const itemId = args[0];
    return this.purchaseItem(message.author, itemId, message);
  },

  async slashExecute(interaction) {
    const itemId = interaction.options.getString('itemid');
    return this.purchaseItem(interaction.user, itemId, interaction);
  },

  async purchaseItem(user, itemId, ctx) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You need to start your adventure first using `.start` or `/start`.', flags: 64 });
    }

    const item = storeItems.find(i => i.id === itemId);
    if (!item) {
      return ctx.reply({ content: '❌ Invalid item ID. Please check the store and try again.', flags: 64 });
    }

    if (player.coins < item.price) {
      return ctx.reply({ content: `❌ You need \`${item.price}\` coins to buy this. You only have \`${player.coins}\`.`, flags: 64 });
    }

    // Deduct coins and add item to inventory (Map version)
    player.coins -= item.price;
    const currentQty = player.inventory.get(item.id) || 0;
    player.inventory.set(item.id, currentQty + 1);

    await player.save();

    const embed = new EmbedBuilder()
      .setTitle('✅ Purchase Successful')
      .setDescription(`You bought **${item.emoji} ${item.name}** for \`${item.price} coins\`.`)
      .setColor('#66ccff')
      .setFooter({ text: `Use /inventory to view your items.`, iconURL: user.displayAvatarURL() });

    return ctx.reply({ embeds: [embed] });
  }
};
