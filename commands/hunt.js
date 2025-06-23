const { EmbedBuilder, SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const path = require('path');
const Player = require('../schemas/playerSchema');
const Quest = require('../schemas/questSchema');

module.exports = {
  name: 'hunt',
  description: 'Hunt monsters and gain XP, coins, and loot.',
  category: 'rpg',
  data: new SlashCommandBuilder()
    .setName('hunt')
    .setDescription('Go on a hunt and battle a monster!'),

  async execute(message) {
    return this.handleHunt(message.author, message);
  },

  async slashExecute(interaction) {
    return this.handleHunt(interaction.user, interaction);
  },

  async handleHunt(user, ctx) {
    const player = await Player.findOne({ userId: user.id });
    if (!player) return ctx.reply('❌ You must start your adventure first using `.start` or `/start`.');

    const cooldown = 1 * 1000;
    const now = Date.now();
    if (player.lastHunt && now - new Date(player.lastHunt).getTime() < cooldown) {
      const remaining = cooldown - (now - new Date(player.lastHunt).getTime());
      const minutes = Math.ceil(remaining / 60000);
      return ctx.reply(`⏳ You are tired! Try hunting again in ${minutes} minute(s).`);
    }

    if (!player.currentHP) player.currentHP = player.stats.health;
    if (player.currentHP <= 0) {
      return ctx.reply('❌ You are too injured to hunt! Use a healing potion to restore your HP.');
    }

    // 💥 Random Enemy Encounter
    const enemyTypes = ['Goblin', 'Slime'];
    const chosen = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

    const enemies = {
      Goblin: {
        name: 'Goblin',
        health: 40 + Math.floor(Math.random() * 20),
        power: 10 + Math.floor(Math.random() * 5),
        image: 'goblins.png',
        xp: 20,
        coins: 15,
        questId: 'goblin_slayer'
      },
      Slime: {
        name: 'Slime',
        health: 30 + Math.floor(Math.random() * 15),
        power: 6 + Math.floor(Math.random() * 3),
        image: 'slime.png',
        xp: 15,
        coins: 10,
        questId: 'slime_slayer'
      }
    };

    const enemy = enemies[chosen];

    const { stats, class: playerClass, weapon = {} } = player;
    const bonusPower = weapon.powerBonus || 0;
    const bonusCrit = weapon.critBonus || 0;
    const basePower = stats.power + bonusPower;
    const baseCritChance = stats.critChance + bonusCrit;

    let playerHP = player.currentHP;
    let enemyHP = enemy.health;
    let turn = 0;
    let log = '';
    let skillUsed = false;
    const hasStrength = player.tempEffects?.strength === true;

    while (playerHP > 0 && enemyHP > 0) {
      turn++;
      const crit = Math.random() < baseCritChance / 100;
      let damage = basePower - enemy.power / 2;

      if (hasStrength && turn === 1) {
        damage *= 1.2;
        log += `💪 Strength Potion buff active! Your attack is boosted.\n`;
      }

      if (crit) damage *= 1.5;
      damage = Math.round(damage);
      enemyHP -= damage;

      log += `🗡️ Turn ${turn}: You hit the ${enemy.name.toLowerCase()} for ${damage}${crit ? ' (CRIT!)' : ''}.\n`;
      if (enemyHP <= 0) break;

      const enemyHit = enemy.power - stats.defense / 3;
      const taken = Math.max(1, Math.round(enemyHit));
      playerHP -= taken;
      log += `👾 ${enemy.name} hits you for ${taken}.\n`;

      if (!skillUsed && Math.random() < 0.3) {
        skillUsed = true;
        log += `✨ Your ${playerClass} skill activates! ${getSkillEffect(playerClass)}\n`;
        enemyHP -= 10;
      }
    }

    const won = playerHP > 0;
    const xpGained = won ? enemy.xp : 5;
    const coinsGained = won ? enemy.coins : 5;

    player.xp += xpGained;
    player.coins += coinsGained;
    player.currentHP = Math.max(0, playerHP);
    player.lastHunt = new Date();

    if (player.tempEffects?.strength) {
      delete player.tempEffects.strength;
    }

    const xpNeeded = player.level * 100;
    if (player.xp >= xpNeeded) {
      player.level++;
      player.xp -= xpNeeded;
      player.currentHP = player.stats.health;
      log += `\n📈 You leveled up to level ${player.level}! Your health has been restored.`;

      if (player.level === 10 && !player.ascended) {
        log += `\n🌟 You reached level 10! Use the \`.ascend\` command to unlock your true potential.`;
      }
    }

    // 📜 Quest Progress
    let questCompleted = false;
    const questData = await Quest.findOne({ userId: user.id });
    if (won && questData) {
      const huntQuest = questData.quests.find(q => q.id === enemy.questId && !q.completed);
      if (huntQuest) {
        huntQuest.progress += 1;
        if (huntQuest.progress >= huntQuest.goal) {
          huntQuest.completed = true;
          questCompleted = true;
        }
        await questData.save();
      }
    }

    await player.save();

    const imagePath = path.join(__dirname, `../assets/${enemy.image}`);
    const attachment = new AttachmentBuilder(imagePath);

    const embed = new EmbedBuilder()
      .setTitle(won ? `🏆 Victory! (${enemy.name})` : `💀 Defeat! (${enemy.name})`)
      .setDescription(log)
      .addFields(
        { name: 'XP Gained', value: `${xpGained}`, inline: true },
        { name: 'Coins Gained', value: `${coinsGained} 🪙`, inline: true },
        { name: 'Remaining HP', value: `${Math.max(0, playerHP)} / ${stats.health} ❤️`, inline: true }
      )
      .setImage(`attachment://${enemy.image}`)
      .setColor(won ? '#2ecc71' : '#e74c3c');

    if (questCompleted) {
      embed.addFields({
        name: '📜 Quest Complete!',
        value: `You finished the **${enemy.questId.replace('_', ' ')}** quest! Use \`/claim\` to get your rewards.`
      });
    }

    return ctx.reply({ embeds: [embed], files: [attachment] });
  }
};

function getSkillEffect(className) {
  switch (className) {
    case 'Tank': return 'You block 50% of damage this turn.';
    case 'Mage': return 'You unleash a burst of arcane power for 10 extra damage.';
    case 'Warrior': return 'You enter a berserk state, boosting your damage.';
    case 'Assassin': return 'You strike from the shadows with deadly precision.';
    default: return '';
  }
}
