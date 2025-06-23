const { createCanvas, loadImage } = require('canvas');
const { AttachmentBuilder } = require('discord.js');

function calculateLoveScore(name1, name2) {
  const combined = [name1.toLowerCase(), name2.toLowerCase()].sort().join('');
  let total = 0;
  for (let i = 0; i < combined.length; i++) {
    total += combined.charCodeAt(i);
  }
  return total % 101; // Score between 0-100
}

module.exports = {
  name: 'ship',
  description: 'Ships two users and shows their compatibility based on names!',
  aliases: ['love'],
  category: 'fun',
  async execute(message) {
    const user1 = message.mentions.users.first();
    const user2 = message.mentions.users.at(1);

    if (!user1 || !user2) {
      return message.reply('❗ Mention two users to ship, e.g. `.ship @user1 @user2`');
    }

    const score = calculateLoveScore(user1.username, user2.username);
    const shipName = (user1.username.slice(0, 3) + user2.username.slice(-3)).toLowerCase();

    let emoji = '💔';
    if (score >= 80) emoji = '💖';
    else if (score >= 60) emoji = '💕';
    else if (score >= 40) emoji = '💘';
    else emoji = '💔';

    const canvas = createCanvas(256, 128);
    const ctx = canvas.getContext('2d');

    const avatar1 = await loadImage(user1.displayAvatarURL({ extension: 'png', size: 128 }));
    const avatar2 = await loadImage(user2.displayAvatarURL({ extension: 'png', size: 128 }));

    ctx.drawImage(avatar1, 0, 0, 128, 128);
    ctx.drawImage(avatar2, 128, 0, 128, 128);

    const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'ship.png' });

    message.channel.send({
      embeds: [{
        title: `${emoji} ${user1.username} ❤ ${user2.username}`,
        description: `**Ship Name:** \`${shipName}\`\n**Compatibility:** \`${score}%\``,
        color: 0xff69b4,
        image: { url: 'attachment://ship.png' },
        footer: { text: '💘 Love calculated by Yuugen' }
      }],
      files: [attachment]
    });
  }
};
