module.exports = function assignStatsByClass(className) {
  switch (className) {
    case 'Tank':
      return { health: 150, power: 40, defense: 40, speed: 10, critChance: 5 };
    case 'Mage':
      return { health: 90, power: 80, defense: 15, speed: 15, critChance: 5 };
    case 'Warrior':
      return { health: 110, power: 80, defense: 25, speed: 20, critChance: 10 };
    case 'Assassin':
      return { health: 95, power: 55, defense: 15, speed: 35, critChance: 25 };
    default:
      return { health: 100, power: 50, defense: 20, speed: 10, critChance: 5 };
  }
};
