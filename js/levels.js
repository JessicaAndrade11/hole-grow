const PURPLE_TINT = ['#CDB4FF', '#B9A0F0', '#DCCBFF'];
const PINK_TINT = ['#FFB5C2', '#FF9FB2', '#FFC8D3'];
const MINT_TINT = ['#B5EAD7', '#9FDFC6', '#C8F0E1'];
const BLUE_TINT = ['#A0C4FF', '#8DB5F5', '#B7D3FF'];
const YELLOW_TINT = ['#FFE5A0', '#FFD97A', '#FFEDB8'];

const FLOOR_CREAM = ['#FFF6E9', '#FBEBD7'];
const FLOOR_PINK = ['#FFF0F3', '#FCE1E8'];
const FLOOR_MINT = ['#EAF7EE', '#D8F0E0'];
const FLOOR_SAND = ['#FFF4D6', '#FCEBC0'];
const FLOOR_LAVENDER = ['#EEF0FF', '#E0E4FB'];

const LEVELS = [
  {
    name: 'Level 1',
    theme: 'Vanity',
    seed: 1,
    floor: FLOOR_CREAM,
    objects: { flower: 7, lipstick: 5, vase: 4, cup: 5, book: 5, gift: 4 },
    goals: { flower: 5, lipstick: 3, vase: 2 }
  },
  {
    name: 'Level 2',
    theme: 'Bakery',
    seed: 2,
    floor: FLOOR_PINK,
    objects: { cupcake: 8, donut: 8, cup: 5, jar: 5, cake: 3 },
    goals: { donut: 8, cupcake: 5, cake: 2 }
  },
  {
    name: 'Level 3',
    theme: 'Garden',
    seed: 3,
    floor: FLOOR_MINT,
    objects: { flower: 10, mushroom: 8, plant: 6, vase: 4, bucket: 4 },
    goals: { mushroom: 6, plant: 3, flower: 8 }
  },
  {
    name: 'Level 4',
    theme: 'Beach',
    seed: 4,
    floor: FLOOR_SAND,
    objects: { shell: 10, starfish: 8, bucket: 5, ball: 5, cup: 4 },
    goals: { shell: 7, starfish: 5, ball: 3 }
  },
  {
    name: 'Level 5',
    theme: 'Toy Room',
    seed: 5,
    floor: FLOOR_LAVENDER,
    objects: { block: 8, duck: 7, ball: 4, teddy: 4, book: 5, gift: 4 },
    goals: { duck: 5, block: 8, teddy: 2 }
  },
  {
    name: 'Level 6',
    theme: 'Flower Field',
    seed: 6,
    floor: FLOOR_MINT,
    size: [1, 2],
    growth: 0.12,
    groups: [
      { type: 'flower', pattern: 'cluster', count: 40 },
      { type: 'flower', pattern: 'ring', count: 24 },
      { type: 'flower', pattern: 'grid', count: 30, cols: 6 },
      { type: 'plant', pattern: 'grid', count: 9, cols: 3 },
      { type: 'plant', pattern: 'scatter', count: 6 },
      { type: 'vase', pattern: 'line', count: 6 },
      { type: 'vase', pattern: 'scatter', count: 4 },
      { type: 'mushroom', pattern: 'scatter', count: 20 }
    ],
    goals: { flower: 80, plant: 12, vase: 8 }
  },
  {
    name: 'Level 7',
    theme: 'Donut Shop',
    seed: 7,
    floor: FLOOR_PINK,
    size: [1.5, 2],
    growth: 0.1,
    groups: [
      { type: 'donut', pattern: 'grid', count: 60, cols: 10 },
      { type: 'donut', pattern: 'tower', count: 10, repeat: 4 },
      { type: 'donut', pattern: 'cluster', count: 30 },
      { type: 'cupcake', pattern: 'ring', count: 20, repeat: 2 },
      { type: 'cupcake', pattern: 'cluster', count: 25 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 4 },
      { type: 'jar', pattern: 'scatter', count: 10 }
    ],
    goals: { donut: 110, cupcake: 50, cake: 10 }
  },
  {
    name: 'Level 8',
    theme: 'Toy Box',
    seed: 8,
    floor: FLOOR_LAVENDER,
    size: [1.5, 2],
    growth: 0.1,
    groups: [
      { type: 'block', pattern: 'tower', count: 10, repeat: 5 },
      { type: 'block', pattern: 'grid', count: 30, cols: 6 },
      { type: 'duck', pattern: 'cluster', count: 35 },
      { type: 'duck', pattern: 'line', count: 10, repeat: 2 },
      { type: 'book', pattern: 'tower', count: 8, repeat: 2 },
      { type: 'ball', pattern: 'scatter', count: 8 },
      { type: 'teddy', pattern: 'scatter', count: 6 }
    ],
    goals: { block: 70, duck: 50, teddy: 5 }
  },
  {
    name: 'Level 9',
    theme: 'Purple Party',
    seed: 9,
    floor: FLOOR_CREAM,
    tint: PURPLE_TINT,
    size: [1.5, 2.5],
    growth: 0.09,
    groups: [
      { type: 'donut', pattern: 'grid', count: 64, cols: 8 },
      { type: 'cupcake', pattern: 'cluster', count: 50 },
      { type: 'cupcake', pattern: 'ring', count: 24 },
      { type: 'jar', pattern: 'grid', count: 16, cols: 4 },
      { type: 'jar', pattern: 'scatter', count: 12 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 5 },
      { type: 'cup', pattern: 'tower', count: 6, repeat: 4 }
    ],
    goals: { cupcake: 65, jar: 25, cake: 12 }
  },
  {
    name: 'Level 10',
    theme: 'Seaside',
    seed: 10,
    floor: FLOOR_SAND,
    size: [2, 2.5],
    growth: 0.08,
    groups: [
      { type: 'shell', pattern: 'cluster', count: 60 },
      { type: 'shell', pattern: 'ring', count: 30 },
      { type: 'shell', pattern: 'grid', count: 40, cols: 8 },
      { type: 'starfish', pattern: 'ring', count: 24, repeat: 3 },
      { type: 'starfish', pattern: 'scatter', count: 20 },
      { type: 'bucket', pattern: 'grid', count: 12, cols: 4 },
      { type: 'ball', pattern: 'line', count: 6, repeat: 2 },
      { type: 'ball', pattern: 'scatter', count: 4 },
      { type: 'cup', pattern: 'tower', count: 5, repeat: 3 }
    ],
    goals: { shell: 120, starfish: 80, ball: 14 }
  },
  {
    name: 'Level 11',
    theme: 'Beauty Store',
    seed: 11,
    floor: FLOOR_CREAM,
    size: [1.5, 2.5],
    growth: 0.08,
    groups: [
      { type: 'lipstick', pattern: 'grid', count: 60, cols: 10 },
      { type: 'lipstick', pattern: 'cluster', count: 50 },
      { type: 'lipstick', pattern: 'line', count: 12, repeat: 3 },
      { type: 'vase', pattern: 'grid', count: 12, cols: 4 },
      { type: 'vase', pattern: 'scatter', count: 10 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 8 },
      { type: 'gift', pattern: 'scatter', count: 12 },
      { type: 'flower', pattern: 'ring', count: 30 }
    ],
    goals: { lipstick: 130, vase: 20, gift: 30 }
  },
  {
    name: 'Level 12',
    theme: 'Mushroom Forest',
    seed: 12,
    floor: FLOOR_MINT,
    size: [2, 3],
    growth: 0.07,
    groups: [
      { type: 'mushroom', pattern: 'cluster', count: 80 },
      { type: 'mushroom', pattern: 'cluster', count: 60 },
      { type: 'mushroom', pattern: 'ring', count: 36 },
      { type: 'mushroom', pattern: 'scatter', count: 40 },
      { type: 'plant', pattern: 'grid', count: 20, cols: 5 },
      { type: 'plant', pattern: 'scatter', count: 15 },
      { type: 'flower', pattern: 'grid', count: 50, cols: 10 },
      { type: 'flower', pattern: 'ring', count: 40 },
      { type: 'flower', pattern: 'scatter', count: 30 }
    ],
    goals: { mushroom: 190, plant: 30, flower: 100 }
  },
  {
    name: 'Level 13',
    theme: 'Pink Bakery',
    seed: 13,
    floor: FLOOR_CREAM,
    tint: PINK_TINT,
    size: [2, 3],
    growth: 0.07,
    groups: [
      { type: 'donut', pattern: 'cluster', count: 80 },
      { type: 'donut', pattern: 'grid', count: 60, cols: 10 },
      { type: 'donut', pattern: 'tower', count: 10, repeat: 6 },
      { type: 'cupcake', pattern: 'ring', count: 30, repeat: 2 },
      { type: 'cupcake', pattern: 'cluster', count: 50 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 6 },
      { type: 'jar', pattern: 'scatter', count: 20 }
    ],
    goals: { donut: 180, cupcake: 100, cake: 16 }
  },
  {
    name: 'Level 14',
    theme: 'Library',
    seed: 14,
    floor: FLOOR_CREAM,
    size: [2, 3],
    growth: 0.07,
    groups: [
      { type: 'book', pattern: 'tower', count: 12, repeat: 16 },
      { type: 'book', pattern: 'grid', count: 40, cols: 8 },
      { type: 'cup', pattern: 'tower', count: 8, repeat: 8 },
      { type: 'cup', pattern: 'grid', count: 30, cols: 6 },
      { type: 'jar', pattern: 'grid', count: 20, cols: 5 },
      { type: 'jar', pattern: 'scatter', count: 15 },
      { type: 'plant', pattern: 'scatter', count: 10 }
    ],
    goals: { book: 210, cup: 85, jar: 30 }
  },
  {
    name: 'Level 15',
    theme: 'Grand Finale',
    seed: 15,
    floor: FLOOR_LAVENDER,
    size: [2.5, 3],
    growth: 0.06,
    groups: [
      { type: 'flower', pattern: 'cluster', count: 80 },
      { type: 'flower', pattern: 'ring', count: 40 },
      { type: 'donut', pattern: 'grid', count: 60, cols: 10 },
      { type: 'donut', pattern: 'tower', count: 10, repeat: 4 },
      { type: 'duck', pattern: 'cluster', count: 40 },
      { type: 'block', pattern: 'tower', count: 10, repeat: 4 },
      { type: 'teddy', pattern: 'grid', count: 9, cols: 3 },
      { type: 'teddy', pattern: 'scatter', count: 4 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 5 },
      { type: 'ball', pattern: 'scatter', count: 8 }
    ],
    goals: { flower: 110, donut: 95, teddy: 12, cake: 14 }
  },
  {
    name: 'Level 16',
    theme: 'Blue Lagoon',
    seed: 16,
    floor: FLOOR_SAND,
    tint: BLUE_TINT,
    size: [2.5, 3],
    growth: 0.06,
    groups: [
      { type: 'shell', pattern: 'cluster', count: 90 },
      { type: 'shell', pattern: 'grid', count: 60, cols: 10 },
      { type: 'starfish', pattern: 'cluster', count: 60 },
      { type: 'starfish', pattern: 'ring', count: 30, repeat: 2 },
      { type: 'ball', pattern: 'grid', count: 9, cols: 3 },
      { type: 'ball', pattern: 'scatter', count: 8 },
      { type: 'cup', pattern: 'tower', count: 8, repeat: 6 }
    ],
    goals: { shell: 140, starfish: 110, ball: 15, cup: 44 }
  },
  {
    name: 'Level 17',
    theme: 'Candy Mountain',
    seed: 17,
    floor: FLOOR_PINK,
    size: [2.5, 3.5],
    growth: 0.055,
    groups: [
      { type: 'donut', pattern: 'tower', count: 12, repeat: 10 },
      { type: 'donut', pattern: 'cluster', count: 100 },
      { type: 'cupcake', pattern: 'grid', count: 80, cols: 10 },
      { type: 'cupcake', pattern: 'ring', count: 36, repeat: 2 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 10 },
      { type: 'jar', pattern: 'grid', count: 24, cols: 6 }
    ],
    goals: { donut: 210, cupcake: 145, cake: 28, jar: 22 }
  },
  {
    name: 'Level 18',
    theme: 'Mint Madness',
    seed: 18,
    floor: FLOOR_CREAM,
    tint: MINT_TINT,
    size: [2.5, 3.5],
    growth: 0.055,
    groups: [
      { type: 'mushroom', pattern: 'cluster', count: 100, repeat: 2 },
      { type: 'flower', pattern: 'ring', count: 48, repeat: 2 },
      { type: 'plant', pattern: 'grid', count: 30, cols: 6 },
      { type: 'plant', pattern: 'scatter', count: 20 },
      { type: 'vase', pattern: 'grid', count: 16, cols: 4 },
      { type: 'vase', pattern: 'scatter', count: 10 }
    ],
    goals: { mushroom: 190, flower: 92, plant: 47, vase: 24 }
  },
  {
    name: 'Level 19',
    theme: 'Block City',
    seed: 19,
    floor: FLOOR_LAVENDER,
    size: [3, 3.5],
    growth: 0.05,
    groups: [
      { type: 'block', pattern: 'tower', count: 14, repeat: 16 },
      { type: 'block', pattern: 'grid', count: 60, cols: 10 },
      { type: 'book', pattern: 'tower', count: 10, repeat: 8 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 10 },
      { type: 'teddy', pattern: 'grid', count: 12, cols: 4 }
    ],
    goals: { block: 270, book: 76, gift: 28, teddy: 12 }
  },
  {
    name: 'Level 20',
    theme: 'Golden Hour',
    seed: 20,
    floor: FLOOR_CREAM,
    tint: YELLOW_TINT,
    size: [3, 3.5],
    growth: 0.05,
    groups: [
      { type: 'duck', pattern: 'cluster', count: 120 },
      { type: 'duck', pattern: 'line', count: 16, repeat: 4 },
      { type: 'flower', pattern: 'cluster', count: 100 },
      { type: 'flower', pattern: 'grid', count: 60, cols: 10 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 8 },
      { type: 'ball', pattern: 'scatter', count: 12 }
    ],
    goals: { duck: 175, flower: 152, cake: 23, ball: 12 }
  },
  {
    name: 'Level 21',
    theme: 'Perfume Palace',
    seed: 21,
    floor: FLOOR_PINK,
    size: [3, 3.5],
    growth: 0.048,
    groups: [
      { type: 'lipstick', pattern: 'grid', count: 100, cols: 10 },
      { type: 'lipstick', pattern: 'cluster', count: 120 },
      { type: 'vase', pattern: 'grid', count: 25, cols: 5 },
      { type: 'vase', pattern: 'ring', count: 20 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 14 },
      { type: 'flower', pattern: 'ring', count: 40, repeat: 2 }
    ],
    goals: { lipstick: 210, vase: 43, gift: 40, flower: 76 }
  },
  {
    name: 'Level 22',
    theme: 'Midnight Bakery',
    seed: 22,
    floor: FLOOR_LAVENDER,
    tint: PURPLE_TINT,
    size: [3, 4],
    growth: 0.045,
    groups: [
      { type: 'donut', pattern: 'grid', count: 120, cols: 12 },
      { type: 'donut', pattern: 'tower', count: 12, repeat: 8 },
      { type: 'cupcake', pattern: 'cluster', count: 120 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 12 },
      { type: 'jar', pattern: 'grid', count: 30, cols: 6 },
      { type: 'cup', pattern: 'tower', count: 10, repeat: 6 }
    ],
    goals: { donut: 210, cupcake: 116, cake: 35, jar: 29 }
  },
  {
    name: 'Level 23',
    theme: 'Toy Factory',
    seed: 23,
    floor: FLOOR_CREAM,
    size: [3, 4],
    growth: 0.045,
    groups: [
      { type: 'block', pattern: 'tower', count: 15, repeat: 14 },
      { type: 'duck', pattern: 'cluster', count: 150 },
      { type: 'ball', pattern: 'grid', count: 16, cols: 4 },
      { type: 'ball', pattern: 'scatter', count: 10 },
      { type: 'teddy', pattern: 'grid', count: 16, cols: 4 },
      { type: 'teddy', pattern: 'scatter', count: 6 },
      { type: 'book', pattern: 'tower', count: 12, repeat: 6 }
    ],
    goals: { block: 205, duck: 146, ball: 25, teddy: 21 }
  },
  {
    name: 'Level 24',
    theme: 'Pink Paradise',
    seed: 24,
    floor: FLOOR_CREAM,
    tint: PINK_TINT,
    size: [3, 4],
    growth: 0.042,
    groups: [
      { type: 'flower', pattern: 'cluster', count: 150 },
      { type: 'lipstick', pattern: 'grid', count: 120, cols: 12 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 15 },
      { type: 'vase', pattern: 'grid', count: 30, cols: 6 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 10 },
      { type: 'teddy', pattern: 'scatter', count: 15 }
    ],
    goals: { flower: 146, lipstick: 117, gift: 44, cake: 29, teddy: 15 }
  },
  {
    name: 'Level 25',
    theme: 'The Ultimate',
    seed: 25,
    floor: FLOOR_MINT,
    size: [3, 4],
    growth: 0.04,
    groups: [
      { type: 'flower', pattern: 'cluster', count: 100 },
      { type: 'shell', pattern: 'cluster', count: 100 },
      { type: 'mushroom', pattern: 'cluster', count: 100 },
      { type: 'donut', pattern: 'tower', count: 12, repeat: 8 },
      { type: 'block', pattern: 'tower', count: 12, repeat: 8 },
      { type: 'book', pattern: 'tower', count: 12, repeat: 6 },
      { type: 'ball', pattern: 'grid', count: 12, cols: 4 },
      { type: 'teddy', pattern: 'grid', count: 16, cols: 4 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 10 }
    ],
    goals: { flower: 98, donut: 94, block: 94, teddy: 16, cake: 30 }
  },
  {
    name: 'Level 26',
    theme: 'Bomb Garden',
    seed: 26,
    floor: FLOOR_MINT,
    bombs: true,
    size: [2, 2.5],
    growth: 0.08,
    groups: [
      { type: 'flower', pattern: 'cluster', count: 60 },
      { type: 'mushroom', pattern: 'ring', count: 30 },
      { type: 'plant', pattern: 'grid', count: 9, cols: 3 },
      { type: 'bomb', pattern: 'scatter', count: 25 }
    ],
    goals: { flower: 55, mushroom: 28, plant: 8 }
  },
  {
    name: 'Level 27',
    theme: 'Night Bakery',
    seed: 27,
    floor: FLOOR_PINK,
    fog: true,
    size: [2, 2.5],
    growth: 0.08,
    groups: [
      { type: 'donut', pattern: 'grid', count: 50, cols: 10 },
      { type: 'cupcake', pattern: 'cluster', count: 40 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 5 },
      { type: 'jar', pattern: 'scatter', count: 10 }
    ],
    goals: { donut: 45, cupcake: 36, cake: 13 }
  },
  {
    name: 'Level 28',
    theme: 'Step by Step',
    seed: 28,
    floor: FLOOR_CREAM,
    ordered: true,
    size: [2, 3],
    growth: 0.07,
    groups: [
      { type: 'lipstick', pattern: 'grid', count: 60, cols: 10 },
      { type: 'flower', pattern: 'ring', count: 30 },
      { type: 'vase', pattern: 'scatter', count: 15 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 8 }
    ],
    goals: { lipstick: 55, flower: 28, vase: 13, gift: 22 }
  },
  {
    name: 'Level 29',
    theme: 'Tiny Shore',
    seed: 29,
    floor: FLOOR_SAND,
    maxSize: 0.065,
    size: [2, 2.5],
    growth: 0.08,
    groups: [
      { type: 'shell', pattern: 'cluster', count: 70 },
      { type: 'starfish', pattern: 'ring', count: 30, repeat: 2 },
      { type: 'ball', pattern: 'scatter', count: 10 },
      { type: 'teddy', pattern: 'scatter', count: 8 },
      { type: 'bucket', pattern: 'scatter', count: 10 }
    ],
    goals: { shell: 65, starfish: 55, bucket: 9 }
  },
  {
    name: 'Level 30',
    theme: 'Minefield',
    seed: 30,
    floor: FLOOR_LAVENDER,
    bombs: true,
    size: [2.5, 3],
    growth: 0.07,
    groups: [
      { type: 'duck', pattern: 'cluster', count: 60 },
      { type: 'block', pattern: 'tower', count: 8, repeat: 4 },
      { type: 'ball', pattern: 'scatter', count: 8 },
      { type: 'bomb', pattern: 'grid', count: 36, cols: 6 },
      { type: 'bomb', pattern: 'scatter', count: 30 }
    ],
    goals: { duck: 55, block: 30, ball: 7 }
  },
  {
    name: 'Level 31',
    theme: 'Dark Library',
    seed: 31,
    floor: FLOOR_CREAM,
    fog: true,
    ordered: true,
    size: [2.5, 3],
    growth: 0.065,
    groups: [
      { type: 'book', pattern: 'tower', count: 10, repeat: 10 },
      { type: 'cup', pattern: 'tower', count: 6, repeat: 6 },
      { type: 'jar', pattern: 'grid', count: 16, cols: 4 },
      { type: 'plant', pattern: 'scatter', count: 8 }
    ],
    goals: { cup: 34, book: 95, jar: 15 }
  },
  {
    name: 'Level 32',
    theme: 'Bomb Beach',
    seed: 32,
    floor: FLOOR_SAND,
    bombs: true,
    maxSize: 0.08,
    size: [2.5, 3],
    growth: 0.065,
    groups: [
      { type: 'shell', pattern: 'grid', count: 60, cols: 10 },
      { type: 'starfish', pattern: 'cluster', count: 50 },
      { type: 'cup', pattern: 'tower', count: 5, repeat: 6 },
      { type: 'teddy', pattern: 'scatter', count: 10 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 6 },
      { type: 'bomb', pattern: 'ring', count: 24, repeat: 2 },
      { type: 'bomb', pattern: 'scatter', count: 30 }
    ],
    goals: { shell: 56, starfish: 46, cup: 28 }
  },
  {
    name: 'Level 33',
    theme: 'Midnight Candy',
    seed: 33,
    floor: FLOOR_PINK,
    tint: PINK_TINT,
    fog: true,
    bombs: true,
    size: [2.5, 3],
    growth: 0.06,
    groups: [
      { type: 'donut', pattern: 'cluster', count: 80 },
      { type: 'cupcake', pattern: 'grid', count: 48, cols: 8 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 6 },
      { type: 'bomb', pattern: 'scatter', count: 45 }
    ],
    goals: { donut: 74, cupcake: 44, cake: 16 }
  },
  {
    name: 'Level 34',
    theme: 'One by One',
    seed: 34,
    floor: FLOOR_LAVENDER,
    ordered: true,
    bombs: true,
    size: [2.5, 3.5],
    growth: 0.06,
    groups: [
      { type: 'block', pattern: 'tower', count: 10, repeat: 6 },
      { type: 'duck', pattern: 'line', count: 12, repeat: 4 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 8 },
      { type: 'teddy', pattern: 'grid', count: 9, cols: 3 },
      { type: 'bomb', pattern: 'grid', count: 25, cols: 5 },
      { type: 'bomb', pattern: 'scatter', count: 35 }
    ],
    goals: { duck: 45, block: 56, gift: 22, teddy: 8 }
  },
  {
    name: 'Level 35',
    theme: 'Lights Out',
    seed: 35,
    floor: FLOOR_MINT,
    tint: MINT_TINT,
    fog: true,
    size: [3, 3.5],
    growth: 0.055,
    groups: [
      { type: 'mushroom', pattern: 'cluster', count: 90 },
      { type: 'flower', pattern: 'scatter', count: 60 },
      { type: 'plant', pattern: 'scatter', count: 20 },
      { type: 'vase', pattern: 'scatter', count: 14 }
    ],
    goals: { mushroom: 86, flower: 58, plant: 19, vase: 14 }
  },
  {
    name: 'Level 36',
    theme: 'Tiny Toys',
    seed: 36,
    floor: FLOOR_CREAM,
    maxSize: 0.065,
    ordered: true,
    size: [2.5, 3],
    growth: 0.06,
    groups: [
      { type: 'duck', pattern: 'cluster', count: 60 },
      { type: 'block', pattern: 'grid', count: 40, cols: 8 },
      { type: 'book', pattern: 'tower', count: 6, repeat: 5 },
      { type: 'teddy', pattern: 'scatter', count: 12 },
      { type: 'ball', pattern: 'scatter', count: 12 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 5 }
    ],
    goals: { block: 38, duck: 56, book: 28 }
  },
  {
    name: 'Level 37',
    theme: 'Danger Zone',
    seed: 37,
    floor: FLOOR_LAVENDER,
    tint: PURPLE_TINT,
    bombs: true,
    size: [3, 3.5],
    growth: 0.055,
    groups: [
      { type: 'cupcake', pattern: 'cluster', count: 70 },
      { type: 'jar', pattern: 'grid', count: 25, cols: 5 },
      { type: 'donut', pattern: 'tower', count: 10, repeat: 5 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 6 },
      { type: 'bomb', pattern: 'cluster', count: 30, repeat: 2 },
      { type: 'bomb', pattern: 'grid', count: 36, cols: 6 },
      { type: 'bomb', pattern: 'scatter', count: 50 }
    ],
    goals: { cupcake: 66, jar: 24, donut: 47, cake: 17 }
  },
  {
    name: 'Level 38',
    theme: 'Shadow Garden',
    seed: 38,
    floor: FLOOR_MINT,
    fog: true,
    bombs: true,
    maxSize: 0.08,
    size: [3, 3.5],
    growth: 0.055,
    groups: [
      { type: 'flower', pattern: 'cluster', count: 80 },
      { type: 'mushroom', pattern: 'ring', count: 36, repeat: 2 },
      { type: 'plant', pattern: 'scatter', count: 16 },
      { type: 'teddy', pattern: 'scatter', count: 10 },
      { type: 'ball', pattern: 'scatter', count: 10 },
      { type: 'bomb', pattern: 'scatter', count: 60 }
    ],
    goals: { flower: 76, mushroom: 68, plant: 15 }
  },
  {
    name: 'Level 39',
    theme: 'Master Order',
    seed: 39,
    floor: FLOOR_PINK,
    fog: true,
    ordered: true,
    bombs: true,
    size: [3, 4],
    growth: 0.05,
    groups: [
      { type: 'lipstick', pattern: 'grid', count: 80, cols: 10 },
      { type: 'flower', pattern: 'cluster', count: 60 },
      { type: 'gift', pattern: 'tower', count: 3, repeat: 10 },
      { type: 'vase', pattern: 'scatter', count: 18 },
      { type: 'teddy', pattern: 'scatter', count: 8 },
      { type: 'bomb', pattern: 'ring', count: 30, repeat: 2 },
      { type: 'bomb', pattern: 'scatter', count: 50 }
    ],
    goals: { flower: 56, lipstick: 76, vase: 17, gift: 28, teddy: 8 }
  },
  {
    name: 'Level 40',
    theme: 'The Final Test',
    seed: 40,
    floor: FLOOR_LAVENDER,
    fog: true,
    ordered: true,
    bombs: true,
    maxSize: 0.09,
    size: [3, 4],
    growth: 0.05,
    groups: [
      { type: 'shell', pattern: 'cluster', count: 70 },
      { type: 'duck', pattern: 'cluster', count: 60 },
      { type: 'donut', pattern: 'tower', count: 10, repeat: 6 },
      { type: 'block', pattern: 'tower', count: 10, repeat: 5 },
      { type: 'teddy', pattern: 'scatter', count: 12 },
      { type: 'cake', pattern: 'tower', count: 3, repeat: 8 },
      { type: 'ball', pattern: 'scatter', count: 10 },
      { type: 'bomb', pattern: 'grid', count: 36, cols: 6 },
      { type: 'bomb', pattern: 'cluster', count: 30, repeat: 2 },
      { type: 'bomb', pattern: 'scatter', count: 60 }
    ],
    goals: { shell: 66, duck: 56, donut: 56, block: 46, teddy: 11 }
  }
];