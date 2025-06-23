// 📁 commands/start.js
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, AttachmentBuilder, SlashCommandBuilder } = require('discord.js');
const path = require('path');
const Player = require('../schemas/playerSchema');
const assignStatsByClass = require('../utils/assignStatsByClass');

const classes = [
  {
    name: 'Tank',
    emoji: '🛡️',
    description: 'High defense, absorbs damage.',
    file: 'tank.png',
    stats: assignStatsByClass('Tank'),
    skill: 'Shield Wall — Reduce all incoming damage for 2 turns.'
  },
  {
    name: 'Mage',
    emoji: '🔮',
    description: 'High power, glass cannon.',
    file: 'mage.png',
    stats: assignStatsByClass('Mage'),
    skill: 'Arcane Burst — Deals massive AoE damage with a chance to burn.'
  },
  {
    name: 'Warrior',
    emoji: '⚔️',
    description: 'Balanced melee fighter.',
    file: 'warrior.png',
    stats: assignStatsByClass('Warrior'),
    skill: 'Berserk — Temporarily boosts power and speed.'
  },
  {
    name: 'Assassin',
    emoji: '🗡️',
    description: 'Fast, high critical damage.',
    file: 'assassin.png',
    stats: assignStatsByClass('Assassin'),
    skill: 'Shadow Strike — High crit attack that may cause bleed.'
  }
];

module.exports = {
  name: 'start',
  description: 'Begin your RPG journey.',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('start')
    .setDescription('Begin your RPG journey.'),

  async execute(message) {
    return this.sendStart(message.author, message);
  },

  async slashExecute(interaction) {
    return this.sendStart(interaction.user, interaction);
  },

  async sendStart(user, ctx) {
    const userId = user.id;
    const existing = await Player.findOne({ userId });
    if (existing) return ctx.reply('❌ You already started your journey.');

    let page = 0;

    const generateMessagePayload = (i) => {
      const imagePath = path.join(__dirname, `../assets/${classes[i].file}`);
      const attachment = new AttachmentBuilder(imagePath);
      const stats = classes[i].stats;

      return {
        embeds: [
          new EmbedBuilder()
            .setTitle(`${classes[i].emoji} ${classes[i].name}`)
            .setDescription(`${classes[i].description}\n\n**Stats:**\n❤️ Health: ${stats.health}\n💥 Power: ${stats.power}\n🛡️ Defense: ${stats.defense}\n⚡ Speed: ${stats.speed}\n🎯 Crit Chance: ${stats.critChance}%\n\n**Skill:**\n*${classes[i].skill}*`)
            .setColor('#8e44ad')
            .setImage(`attachment://${classes[i].file}`)
            .setFooter({ text: `Page ${i + 1} of ${classes.length}` })
        ],
        files: [attachment],
        components: [row(i)]
      };
    };

    const row = (i) => new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('prev').setLabel('⬅️ Previous').setStyle(ButtonStyle.Secondary).setDisabled(i === 0),
      new ButtonBuilder().setCustomId('select').setLabel('✅ Select Class').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('next').setLabel('Next ➡️').setStyle(ButtonStyle.Secondary).setDisabled(i === classes.length - 1)
    );

    const replyMsg = await ctx.reply(generateMessagePayload(page));

    const collector = replyMsg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 60000 });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== userId) {
        return interaction.reply({ content: '❌ This isn’t your journey.', flags: 64 });
      }

      if (interaction.customId === 'next') {
        page++;
        await interaction.update(generateMessagePayload(page));
      } else if (interaction.customId === 'prev') {
        page--;
        await interaction.update(generateMessagePayload(page));
      } else if (interaction.customId === 'select') {
        const selectedClass = classes[page].name;
        const stats = assignStatsByClass(selectedClass);

        await Player.create({
          userId,
          class: selectedClass,
          stats
        });

        const imagePath = path.join(__dirname, `../assets/${classes[page].file}`);
        const attachment = new AttachmentBuilder(imagePath);

        await interaction.update({
          embeds: [
            new EmbedBuilder()
              .setTitle(`🎉 Welcome, ${classes[page].emoji} ${selectedClass}!`)
              .setDescription('Your journey begins now. Use `.profile` to view your stats.')
              .setColor('#00b894')
              .setImage(`attachment://${classes[page].file}`)
          ],
          files: [attachment],
          components: []
        });

        collector.stop();
      }
    });

    collector.on('end', () => {
      replyMsg.edit({ components: [] }).catch(() => {});
    });
  }
};
