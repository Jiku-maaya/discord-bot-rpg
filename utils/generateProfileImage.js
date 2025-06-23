const { createCanvas, loadImage } = require('canvas');

const { AttachmentBuilder } = require('discord.js');
const path = require('path');

function drawProgressBar(ctx, x, y, w, h, value, max, color) {
  ctx.fillStyle = '#333';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, value / max)) * w, h);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

async function generateProfileImage(playerData, user) {
  const canvas = createCanvas(800, 450);
  const ctx = canvas.getContext('2d');

  // === Load background
  const bg = await loadImage(path.join(__dirname, '../assets/castle-pixel.png'));
  ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

  // === Ascended gold border
  if (playerData.ascended) {
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  }

  // === Overlay box
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(30, 30, 740, 390);

  // === Load avatar
  const avatarURL = user.displayAvatarURL({ extension: 'png', size: 128 });
  const avatar = await loadImage(avatarURL);
  ctx.save();
  ctx.beginPath();
  ctx.arc(100, 100, 50, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(avatar, 50, 50, 100, 100);
  ctx.restore();

  // === Load class icon
  const classIcon = await loadImage(path.join(__dirname, `../assets/${playerData.class.toLowerCase()}.png`));
  ctx.drawImage(classIcon, 640, 280, 120, 120);

  // === Load coin icon
  const coinIcon = await loadImage(path.join(__dirname, '../assets/coinbag.png'));

  // === Username & Info
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px Sans';
  ctx.fillText(user.username, 170, 60);

  ctx.font = '20px Sans';
  ctx.fillText(`Class: ${playerData.class}`, 170, 90);
  ctx.fillText(`Level: ${playerData.level}`, 170, 120);

  // === HP Bar
  ctx.font = '16px Sans';
  ctx.fillText(`HP: ${playerData.currentHP}/${playerData.stats.health}`, 170, 145);
  drawProgressBar(ctx, 170, 155, 300, 20, playerData.currentHP, playerData.stats.health, '#e74c3c');

  // === Stats
  const stats = playerData.stats;
  ctx.font = '18px Sans';
  ctx.fillStyle = '#00ffff';
  ctx.fillText(`Power: ${stats.power}`, 170, 200);
  ctx.fillText(`Defense: ${stats.defense}`, 360, 200);
  ctx.fillText(`Crit: ${stats.critChance}%`, 170, 230);
  ctx.fillText(`Speed: ${stats.speed}`, 360, 230);

  // === Coins (with image)
  ctx.drawImage(coinIcon, 170, 250, 24, 24);
  ctx.fillStyle = '#FFD700';
  ctx.font = '20px Sans';
  ctx.fillText(`${playerData.coins}`, 200, 270);

  // === Weapon info
  if (playerData.weapon?.name) {
    ctx.fillStyle = '#ffcc66';
    ctx.font = '20px Sans';
    ctx.fillText(`Weapon: ${playerData.weapon.name}`, 170, 310);
    ctx.font = '16px Sans';
    ctx.fillText(`+${playerData.weapon.powerBonus} Power`, 170, 335);
  }

  // === Buffs
  const activeBuffs = [];
  if (playerData.inventory?.get('strength_potion_active')) activeBuffs.push('Strength');
  if (playerData.inventory?.get('speed_potion_active')) activeBuffs.push('Speed');

  if (activeBuffs.length > 0) {
    ctx.fillStyle = '#7fff7f';
    ctx.font = '16px Sans';
    activeBuffs.forEach((buff, i) => {
      ctx.fillText(`🧪 ${buff}`, 360, 310 + (i * 22));
    });
  }

  return new AttachmentBuilder(canvas.toBuffer('image/png'), { name: 'profile.png' });
}

module.exports = generateProfileImage;
