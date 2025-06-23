const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ComponentType
} = require('discord.js');

module.exports = {
  name: 'help',
  description: 'Shows the help menu with categorized commands',

  async execute(message) {
    const { commands } = message.client;

    // Define all categories
    const categories = {
      moderation: [],
      utility: [],
      fun: [],
      action: [],
      music: [],
      anime: [],
      rpg: [],
      other: []
    };

    const emojis = {
      moderation: '🛠️',
      utility: '🧰',
      fun: '🎉',
      action: '💞',
      music: '🎵',
      anime: '🎌',
      rpg: '🎐',
      other: '📦'
    };

    
    const images = {
      moderation: 'https://i.pinimg.com/originals/e5/dd/c0/e5ddc029075f2f1ef6781835d144ea10.gif',
      utility: 'https://i.pinimg.com/originals/04/77/76/0477764895b3b7f5a1996a3776716ac2.gif',
      fun: 'https://i.pinimg.com/originals/64/ed/52/64ed525da97560d1e8f12d86e123d07a.gif',
      action: 'https://i.pinimg.com/originals/fe/39/cf/fe39cfc3be04e3cbd7ffdcabb2e1837b.gif',
      music: 'https://i.pinimg.com/originals/75/e8/b5/75e8b53e19509615d409e26059273349.gif',
      anime: 'https://i.pinimg.com/originals/b8/1a/bb/b81abbc34ada822fb5f9504cf2c1837a.gif',
      rpg: 'https://i.pinimg.com/originals/89/dd/07/89dd078f78bc705694f0f06b1972973d.gif',
      other: 'https://i.pinimg.com/originals/59/87/5b/59875b7804079062af65ef6f353080f1.gif',
    };

    // Group commands into categories, avoid duplicates
    for (const command of commands.values()) {
      const cat = (command.category || 'other').toLowerCase();
      const line = `- \`${command.name}\`${command.description ? `: ${command.description}` : ''}`;
      if (categories[cat] && !categories[cat].includes(line)) {
        categories[cat].push(line);
      } else if (!categories[cat]) {
        categories.other.push(line);
      }
    }

    // Embed builder
    const buildEmbed = (cat) => {
      return new EmbedBuilder()
        .setTitle(`${emojis[cat]} ${cat.charAt(0).toUpperCase() + cat.slice(1)} Commands`)
        .setDescription(categories[cat].length ? categories[cat].join('\n') : 'No commands found.')
        .setColor('#00FFFF')
        .setImage('https://i.pinimg.com/originals/59/87/5b/59875b7804079062af65ef6f353080f1.gif')
        .setFooter({
          text: `Requested by ${message.author.username}`,
          iconURL: message.author.displayAvatarURL()
        });
    };
//rpg
    // Menu builder
    const menu = new StringSelectMenuBuilder()
      .setCustomId('help_menu')
      .setPlaceholder('📚 Choose a command category')
      .addOptions(
        Object.keys(categories).map(cat =>
          new StringSelectMenuOptionBuilder()
            .setLabel(cat.charAt(0).toUpperCase() + cat.slice(1))
            .setValue(cat)
            .setEmoji(emojis[cat])
        )
      );

    const row = new ActionRowBuilder().addComponents(menu);

    const sentMessage = await message.channel.send({
      embeds: [buildEmbed('rpg')],
      components: [row]
    });

    const collector = sentMessage.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 120000 // 2 mins
    });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id)
        return interaction.reply({ content: 'This help panel isn’t for you.', ephemeral: true });

      const selected = interaction.values[0];
      await interaction.update({
        embeds: [buildEmbed(selected)],
        components: [row]
      });
    });

    collector.on('end', async () => {
      try {
        const disabledRow = new ActionRowBuilder().addComponents(menu.setDisabled(true));
        await sentMessage.edit({ components: [disabledRow] });
      } catch (err) {}
    });
  }
};
