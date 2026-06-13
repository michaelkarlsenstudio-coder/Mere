// Server-side source of truth for prices. Never trust prices from the client.
// Amounts are in euro cents.
const IMG = 'https://sava-amsterdam.com/cdn/shop/files/';

const CATALOG = {
  'cross-chain':     { name: 'Cross Chain',            amount: 4995, image: IMG + '29_35cf05e4-4e23-4579-b388-ab5b958109e3.jpg?v=1751964330' },
  'atlas-rope':      { name: 'Atlas Rope Chain 3mm',   amount: 4995, image: IMG + '25_1b543e4a-6913-45c3-87ca-db8846f5ed51.jpg?v=1751964370' },
  'eclipse-cuban':   { name: 'Eclipse Cuban Chain',    amount: 4995, image: IMG + '49_2b916722-4575-4f5d-99f2-668a7fa86b95.jpg?v=1760383227' },
  'emerald-horizon': { name: 'Emerald Horizon Pendant',amount: 5995, image: IMG + '262.jpg?v=1762989106' },
  'infinity-rope':   { name: 'Infinity Rope Bracelet', amount: 4995, image: IMG + '113_6e19c1aa-acff-46b0-bfdd-5c2c8a51e0c0.jpg?v=1751043704' },
  'ocean-clover':    { name: 'Ocean Clover Bracelet',  amount: 5995, image: IMG + '17_5ff257b7-3d0b-4593-ab1d-0ddcc9ca820e.jpg?v=1751043715' },
  'heritage-cuban':  { name: 'Heritage Cuban Bracelet',amount: 3995, image: IMG + '37_cea558c2-2039-4309-b3b8-4084ba03306a.jpg?v=1760467356' },
  'midnight-link':   { name: 'Midnight Link Bracelet', amount: 5995, image: IMG + '1_092c35d9-8081-443b-920d-7d29175aa1df.jpg?v=1751043717' }
};

module.exports = { CATALOG };
