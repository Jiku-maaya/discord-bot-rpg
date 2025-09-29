const {
  SlashCommandBuilder,
  EmbedBuilder,
} = require("discord.js");

module.exports = {
  // Slash command setup
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Show information about a user")
    .addUserOption(option =>
      option.setName("user").setDescription("The user to get info about").setRequired(false)
    ),

  name: "userinfo",
  description: "Show information about a user",
  aliases: ["ui", "whois", "user"],
  category: 'utility',

  async execute(ctx, args) {
    let user;
    let member;

    // --- Slash command ---
    if (ctx.isChatInputCommand?.()) {
      user = ctx.options.getUser("user") || ctx.user;
      member = await ctx.guild.members.fetch(user.id).catch(() => null);
      return sendUserInfo(ctx, user, member);
    }

    // --- Prefix command (!userinfo) ---
    if (ctx.content) {
      user =
        ctx.mentions.users.first() ||
        (args[0] ? await ctx.client.users.fetch(args[0]).catch(() => null) : null) ||
        ctx.author;

      member = ctx.guild ? await ctx.guild.members.fetch(user.id).catch(() => null) : null;
      return sendUserInfo(ctx, user, member);
    }
  },
};

// Helper function to build embed
async function sendUserInfo(ctx, user, member) {
  const fetchedUser = await ctx.client.users.fetch(user.id, { force: true });

  const avatarURL = user.displayAvatarURL({ size: 1024, dynamic: true });
  const bannerURL = fetchedUser.bannerURL({ size: 1024, dynamic: true });

  // Roles
  let roles = member?.roles.cache
    .filter(r => r.id !== ctx.guild.id)
    .map(r => r.toString())
    .join(", ");
  if (!roles || roles.length === 0) roles = "No roles";

  // Embed
  const embed = new EmbedBuilder()
    .setTitle(`${user.username}'s Info`)
    .setThumbnail(avatarURL) // ✅ avatar as thumbnail
    .setImage(bannerURL) // ✅ banner as main image
    .setColor("#00BFFF")
    .addFields(
      { name: "👤 Username", value: `${user.tag}`, inline: true },
      { name: "🆔 ID", value: user.id, inline: true },
      { name: "📅 Account Created", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
      ...(member
        ? [
            { name: "📅 Joined Server", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
            { name: "🎭 Roles", value: roles, inline: false },
          ]
        : []
      )
    );

  // If interaction
  if (ctx.reply) {
    return ctx.reply({ embeds: [embed] });
  }

  // If message
  if (ctx.channel) {
    return ctx.channel.send({ embeds: [embed] });
  }
}
