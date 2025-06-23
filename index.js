// 📁 index.js
require('./keepAlive');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const mongoose = require('mongoose');
const AFK = require('./schemas/afkSchema');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();
const prefix = process.env.PREFIX;
const slashCommands = [];

// Load commands
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.name, command);

  if (command.data) slashCommands.push(command.data.toJSON());
  if (command.aliases && Array.isArray(command.aliases)) {
    command.aliases.forEach(alias => client.commands.set(alias, command));
  }
}

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Slash registration
client.once('ready', async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

  try {
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: slashCommands }
    );
    console.log('✅ Slash commands registered globally');
  } catch (error) {
    console.error('❌ Failed to register slash commands:', error);
  }
});

// 🧠 Slash + Autocomplete handler
client.on('interactionCreate', async interaction => {
  // 🔄 Autocomplete
  if (interaction.isAutocomplete()) {
    const command = client.commands.get(interaction.commandName);
    if (command?.autocomplete) {
      try {
        await command.autocomplete(interaction);
      } catch (err) {
        console.error('❌ Autocomplete error:', err);
      }
    }
    return;
  }

  // ⚔️ Slash command
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      if (command.slashExecute) {
        await command.slashExecute(interaction);
      } else if (command.execute) {
        await command.execute(interaction);
      }
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: '❌ An error occurred while executing this command.',
        ephemeral: true
      });
    }
  }
});

// ✉️ Prefix command + AFK handling
client.on('messageCreate', async message => {
  if (message.author.bot || !message.guild) return;

  // Remove AFK if the user sends a message
  const afkData = await AFK.findOne({ userId: message.author.id });
  if (afkData) {
    await AFK.deleteOne({ userId: message.author.id });
    try {
      if (message.member.manageable && message.member.nickname?.startsWith('[AFK]')) {
        await message.member.setNickname(message.member.nickname.replace('[AFK] ', ''));
      }
    } catch (err) {
      console.error('❌ Failed to remove AFK nickname:', err.message);
    }
    message.reply('🎉 Welcome back! I removed your AFK status.');
  }

  // Notify if user mentions someone AFK
  if (message.mentions.users.size > 0) {
    for (const [, user] of message.mentions.users) {
      const afkTarget = await AFK.findOne({ userId: user.id });
      if (afkTarget) {
        message.channel.send(`🔕 **${user.tag}** is AFK: ${afkTarget.reason}`);
      }
    }
  }

  // Prefix handler
  if (!message.content.startsWith(prefix)) return;
  const args = message.content.slice(prefix.length).trim().split(/\s+/);
  const commandName = args.shift().toLowerCase();
  const command = client.commands.get(commandName);
  if (!command) return;

  try {
    await command.execute(message, args, client);
  } catch (error) {
    console.error(error);
    message.reply('❌ There was an error executing that command.');
  }
});

client.login(process.env.DISCORD_TOKEN);
