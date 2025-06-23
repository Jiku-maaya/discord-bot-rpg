const responses = [
  "Yes!", "No!", "Maybe.", "Ask again later.", "Definitely!", "I don't think so."
];

module.exports = {
  name: '8ball',
  description: 'Answers a yes/no question.',
  category: 'fun',
  execute(message, args) {
    if (!args.length) return message.reply('Ask me a yes/no question!');
    const answer = responses[Math.floor(Math.random() * responses.length)];
    message.channel.send(`🎱 ${answer}`);
  },
};
