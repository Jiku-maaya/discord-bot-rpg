// commands/uptime.js
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "uptime",
  category: "utility",
  description: "Shows how long the bot has been online.",
  execute(message) {
    const totalSeconds = Math.floor(process.uptime());
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const embed = new EmbedBuilder()
      .setTitle("🕒 Uptime")
      .setDescription(
        `**${days}d** ${hours}h ${minutes}m ${seconds}s`
      )
      .setColor("Blurple");

    message.channel.send({ embeds: [embed] });
  },
};
