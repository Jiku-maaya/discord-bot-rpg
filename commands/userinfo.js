const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const Canvas = require('canvas');
const path = require('path');

Canvas.registerFont(path.join(__dirname, '../assets/fonts/Pixelify.ttf'), {
  family: 'Pixelify Sans'
});

module.exports = {
  name: 'userinfo',
  description: 'Display user info as an image card',
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get a user profile card')
    .addUserOption(option =>
      option.setName('target').setDescription('Select a user')
    ),

  async execute(message) {
    try {
      const user = message.mentions.users.first() || message.author;
      const member = message.mentions.members.first() || message.member;
      const buffer = await generateUserCard(user, member);
      const attachment = new AttachmentBuilder(buffer, { name: 'userinfo.png' });
      return message.reply({ files: [attachment] });
    } catch (err) {
      console.error('❌ Error generating image card:', err);
      return message.reply({ content: '❌ Failed to generate user info card.' });
    }
  },

  async slashExecute(interaction) {
    try {
      const user = interaction.options.getUser('target') || interaction.user;
      const member =
        interaction.guild.members.cache.get(user.id) || interaction.member;
      const buffer = await generateUserCard(user, member);
      const attachment = new AttachmentBuilder(buffer, { name: 'userinfo.png' });
      return interaction.reply({ files: [attachment], flags: 64 });
    } catch (err) {
      console.error('❌ Error generating image card:', err);
      return interaction.reply({ content: '❌ Failed to generate user info card.', flags: 64 });
    }
  }
};

async function generateUserCard(user, member) {
  const canvas = Canvas.createCanvas(800, 300);
  const ctx = canvas.getContext('2d');

  // Load background image
  const bgPath = path.join(__dirname, '../assets/bg.png');
  const bg = await Canvas.loadImage(bgPath);
  ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

  // Load avatar safely
  let avatar;
  let avatarURL = user.displayAvatarURL({ extension: 'png', size: 128, forceStatic: true });
  try {
    avatar = await Canvas.loadImage(avatarURL);
  } catch (err) {
    console.error('❌ Avatar load failed:', avatarURL, err);
    throw new Error('Failed to load user avatar image.');
  }

  // Dark semi-transparent overlay behind text
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(200, 50, 570, 200);

  // Draw avatar in circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(120, 150, 64, 0, Math.PI * 2, true);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(avatar, 56, 86, 128, 128);
  ctx.restore();

  // Text styling
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px "Pixelify Sans"';

  const username = `Username: ${user.username}`;
  const id = `ID: ${user.id}`;
  const joined = `Joined: ${new Date(member.joinedAt).toLocaleDateString()}`;
  const created = `Created: ${new Date(user.createdAt).toLocaleDateString()}`;

  let role = '👤 Member';
  if (member.id === member.guild.ownerId) role = '👑 Owner';
  else if (member.permissions.has('Administrator')) role = '🛡️ Admin';
  else if (member.permissions.has('ManageMessages')) role = '🔧 Mod';

  ctx.fillText(username, 220, 90);
  ctx.fillText(id, 220, 125);
  ctx.fillText(joined, 220, 160);
  ctx.fillText(created, 220, 195);
  ctx.fillText(`Role: ${role}`, 220, 230);

  return canvas.toBuffer();
}
