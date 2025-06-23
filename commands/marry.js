const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} = require('discord.js');
const Marriage = require('../schemas/marriageSchema');

module.exports = {
  name: 'marry',
  description: 'Propose marriage to someone',
  category: 'Other',

  async execute(message) {
    const user = message.mentions.users.first();
    const proposer = message.author;

    if (!user || user.bot || user.id === proposer.id) {
      return message.reply('❌ You need to mention someone (not yourself or a bot) to propose to!');
    }

    const [proposerData, targetData] = await Promise.all([
      Marriage.findOne({ userId: proposer.id }),
      Marriage.findOne({ userId: user.id }),
    ]);

    if (proposerData) return message.reply('💍 You are already married!');
    if (targetData) return message.reply(`💍 ${user.tag} is already married!`);

    // Create Accept/Decline buttons
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('accept').setLabel('💍 Accept').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('decline').setLabel('💔 Decline').setStyle(ButtonStyle.Danger)
    );

    const embed = new EmbedBuilder()
      .setTitle('💘 Marriage Proposal')
      .setDescription(`Hey ${user}, do you accept ${proposer.tag}'s proposal?`)
      .setColor('#FF69B4')
      .setFooter({ text: 'You have 60 seconds to respond' });

    const proposalMessage = await message.channel.send({ content: `${user}`, embeds: [embed], components: [row] });

    const collector = proposalMessage.createMessageComponentCollector({ time: 60000 });

    collector.on('collect', async interaction => {
      if (interaction.user.id !== user.id) {
        return interaction.reply({ content: "You're not the one being proposed to!", flags: 1 << 6 });
      }

      if (interaction.customId === 'accept') {
        const now = new Date();

        // Save marriage in DB
        await Marriage.create([
          { userId: proposer.id, partnerId: user.id, marriedAt: now },
          { userId: user.id, partnerId: proposer.id, marriedAt: now },
        ]);

        const successEmbed = new EmbedBuilder()
          .setTitle('🎊 Congratulations!')
          .setDescription(`${proposer.tag} and ${user.tag} are now married! 💖`)
          .setColor('#FF69B4')
          .setTimestamp();

        await interaction.update({ embeds: [successEmbed], components: [] });
        collector.stop();
      } else if (interaction.customId === 'decline') {
        const declineEmbed = new EmbedBuilder()
          .setTitle('❌ Proposal Declined')
          .setDescription(`${user.tag} has declined ${proposer.tag}'s proposal.`)
          .setColor('#FF0000');

        await interaction.update({ embeds: [declineEmbed], components: [] });
        collector.stop();
      }
    });

    collector.on('end', async collected => {
      if (!collected.size) {
        const timeoutEmbed = new EmbedBuilder()
          .setTitle('⌛ Timed Out')
          .setDescription(`Proposal to ${user.tag} timed out.`)
          .setColor('#808080');

        await proposalMessage.edit({ embeds: [timeoutEmbed], components: [] });
      }
    });
  },
};
