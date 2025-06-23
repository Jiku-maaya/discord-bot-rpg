const { PermissionsBitField } = require("discord.js");

module.exports = {
  name: "steal",
  description: "Steal and upload a custom emoji",
  category: "utility",
  async execute(message, args) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageEmojisAndStickers)) {
      return message.reply("❌ You don't have permission to manage emojis.");
    }

    const emoji = args[0];
    if (!emoji) return message.reply("Please provide a custom emoji.");

    const match = emoji.match(/<a?:\w+:(\d+)>/);
    if (!match) return message.reply("Invalid emoji.");

    const emojiId = match[1];
    const isAnimated = emoji.startsWith("<a");
    const ext = isAnimated ? "gif" : "png";
    const url = `https://cdn.discordapp.com/emojis/${emojiId}.${ext}`;

    try {
      const added = await message.guild.emojis.create({ attachment: url, name: `emoji_${emojiId}` });
      message.channel.send(`✅ Emoji added: ${added}`);
    } catch (error) {
      console.error(error);
      message.reply("❌ Failed to add the emoji.");
    }
  }
};
