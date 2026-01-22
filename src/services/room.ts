const adjectives = [
  'Swift', 'Bright', 'Cosmic', 'Digital', 'Epic', 'Fusion', 'Golden', 'Hyper',
  'Infinite', 'Jade', 'Kinetic', 'Lunar', 'Mystic', 'Nova', 'Omega', 'Prism',
  'Quantum', 'Radiant', 'Solar', 'Thunder', 'Ultra', 'Vivid', 'Warp', 'Zen'
]

const nouns = [
  'Alliance', 'Beacon', 'Circuit', 'Dimension', 'Echo', 'Forge', 'Galaxy',
  'Horizon', 'Impulse', 'Junction', 'Keystone', 'Lattice', 'Matrix', 'Nexus',
  'Orbit', 'Pulse', 'Quest', 'Realm', 'Spectrum', 'Titan', 'Unity', 'Vertex'
]

export function generateRandomRoomName(): string {
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)]
  const noun = nouns[Math.floor(Math.random() * nouns.length)]
  const number = Math.floor(Math.random() * 1000)
  return `${adjective}${noun}${number}`
}

export function isValidRoomName(name: string): boolean {
  const validPattern = /^[a-zA-Z0-9_-]+$/
  return validPattern.test(name) && name.length >= 3 && name.length <= 50
}
