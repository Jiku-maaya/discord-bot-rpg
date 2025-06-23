module.exports = {
  name: 'coinflip',
  description: 'Flips a coin.',
  category: 'fun',
  execute(message) {
    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    message.channel.send(`🪙 It’s **${result}**!`);
  },
};
