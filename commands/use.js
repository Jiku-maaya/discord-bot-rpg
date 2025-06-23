// 📁 commands/use.js
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Player = require('../schemas/playerSchema');
const storeItems = require('../data/storeItems');

module.exports = {
  name: 'use',
  description: 'Use an item from your inventory.',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('use')
    .setDescription('Use an item from your inventory.')
    .addStringOption(option =>
      option.setName('itemid')
        .setDescription('Choose an item to use')
        .setRequired(true)
        .setAutocomplete(true)
    ),

  async execute(message, args) {
    const itemId = args[0];
    if (!itemId) return message.reply('❌ Specify an item ID to use.');
    return this.handleUse(message.author, message, itemId);
  },

  async slashExecute(interaction) {
    const itemId = interaction.options.getString('itemid');
    return this.handleUse(interaction.user, interaction, itemId);
  },

  async handleUse(user, ctx, itemId) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) {
      return ctx.reply({ content: '❌ You must start your adventure first with `.start`.', flags: 64 });
    }

    const inv = new Map(player.inventory || []);
    if (!inv.has(itemId) || inv.get(itemId) < 1) {
      return ctx.reply({ content: '❌ You do not own this item.', flags: 64 });
    }

    const item = storeItems.find(i => i.id === itemId);
    if (!item) return ctx.reply({ content: '❌ Invalid item.', flags: 64 });

    let response = `✅ You used **${item.name}**!`;

    // 💊 Healing Effect (Partial)
    if (item.effect === 'heal') {
      const maxHP = player.stats.health || 0;
      const currentHP = player.currentHP || 0;
      const healed = Math.min(maxHP - currentHP, 30);

      if (healed > 0) {
        player.currentHP = currentHP + healed;
        response += `\nYou recovered **${healed} HP**. ❤️`;
      } else {
        response += `\nYour HP is already full. 😌`;
      }
    }

    // 💪 Strength Effect
    if (item.effect === 'strength') {
      player.tempEffects = player.tempEffects || {};
      player.tempEffects.strength = true;
      response += `\nYour strength increases by **20%** for your next battle. 💥`;
    }

    // 🧪 Full Heal Effect
    if (item.effect === 'fullheal') {
      const maxHP = player.stats.health || 0;
      const currentHP = player.currentHP || 0;

      if (currentHP >= maxHP) {
        response += `\nYour HP is already full. 😌`;
      } else {
        const healed = maxHP - currentHP;
        player.currentHP = maxHP;
        response += `\nYou used a Greater Healing Potion and recovered **${healed} HP**. ❤️ (Fully Healed)`;
      }
    }

    // Update inventory
    inv.set(itemId, inv.get(itemId) - 1);
    if (inv.get(itemId) <= 0) inv.delete(itemId);
    player.inventory = Array.from(inv.entries());
    await player.save();

    const embed = new EmbedBuilder()
      .setTitle('🎯 Item Used')
      .setDescription(response)
      .setColor('#58D68D');

    return ctx.reply({ embeds: [embed] });
  },

  // 🔄 Slash Autocomplete
  async autocomplete(interaction) {
    const focused = interaction.options.getFocused();
    const player = await Player.findOne({ userId: interaction.user.id });
    if (!player) return interaction.respond([]);

    const inventory = new Map(player.inventory || []);
    const options = [];

    for (const [itemId, qty] of inventory.entries()) {
      const item = storeItems.find(i => i.id === itemId);
      if (item && item.name.toLowerCase().includes(focused.toLowerCase())) {
        options.push({
          name: `${item.name} (${qty})`,
          value: item.id
        });
      }
    }

    return interaction.respond(options.slice(0, 25));
  }
};
