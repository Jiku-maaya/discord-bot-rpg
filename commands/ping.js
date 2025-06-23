module.exports = {
  name: 'ping',
  description: 'Replies with Pong!',
  category: 'utility',
  execute(message, args) {
    message.channel.send('Pong!');
  },
};
