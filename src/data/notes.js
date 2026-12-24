// Every note and key ingredient in the range, with its Spanish name.
export const NOTES = {
  bergamot: { en: 'Bergamot', es: 'Bergamota' },
  pinkPepper: { en: 'Pink pepper', es: 'Pimienta rosa' },
  figLeaf: { en: 'Fig leaf', es: 'Hoja de higuera' },
  seaSalt: { en: 'Sea salt', es: 'Sal marina' },
  vetiver: { en: 'Vetiver', es: 'Vetiver' },
  cedar: { en: 'Cedar', es: 'Cedro' },
  lemon: { en: 'Lemon', es: 'Limón' },
  blackTea: { en: 'Black tea', es: 'Té negro' },
  birchTar: { en: 'Birch tar', es: 'Brea de abedul' },
  cardamom: { en: 'Cardamom', es: 'Cardamomo' },
  guaiac: { en: 'Guaiac wood', es: 'Madera de guayaco' },
  labdanum: { en: 'Labdanum', es: 'Ládano' },
  neroli: { en: 'Neroli', es: 'Neroli' },
  mandarin: { en: 'Mandarin', es: 'Mandarina' },
  orangeBlossom: { en: 'Orange blossom', es: 'Azahar' },
  jasmine: { en: 'Jasmine', es: 'Jazmín' },
  whiteMusk: { en: 'White musk', es: 'Almizcle blanco' },
  ambrette: { en: 'Ambrette', es: 'Ambreta' },
  carrotSeed: { en: 'Carrot seed', es: 'Semilla de zanahoria' },
  iris: { en: 'Iris', es: 'Iris' },
  violetLeaf: { en: 'Violet leaf', es: 'Hoja de violeta' },
  suedeMusk: { en: 'Suede musk', es: 'Almizcle de ante' },
  sandalwood: { en: 'Sandalwood', es: 'Sándalo' },
  ginger: { en: 'Ginger', es: 'Jengibre' },
  rice: { en: 'Rice', es: 'Arroz' },
  tonka: { en: 'Tonka bean', es: 'Haba tonka' },
  benzoin: { en: 'Benzoin', es: 'Benjuí' },
  grapefruit: { en: 'Grapefruit', es: 'Pomelo' },
  juniper: { en: 'Juniper', es: 'Enebro' },
  cypress: { en: 'Cypress', es: 'Ciprés' },
  oakmoss: { en: 'Oakmoss', es: 'Musgo de roble' },
};

export const FAMILIES = {
  green: { en: 'Green', es: 'Verde' },
  woody: { en: 'Woody', es: 'Amaderado' },
  floral: { en: 'Floral', es: 'Floral' },
  powdery: { en: 'Powdery', es: 'Atalcado' },
  warm: { en: 'Warm', es: 'Cálido' },
};

/** The notes sorted by what they are, for "Shop by note". Every note appears exactly once. */
export const NOTE_GROUPS = [
  { id: 'citrus', name: { en: 'Citrus', es: 'Cítricos' }, notes: ['bergamot', 'lemon', 'mandarin', 'grapefruit'] },
  { id: 'leaves', name: { en: 'Leaves and greens', es: 'Hojas y verdes' }, notes: ['figLeaf', 'violetLeaf', 'blackTea', 'cypress', 'juniper', 'oakmoss'] },
  { id: 'spice', name: { en: 'Spice, seed and grain', es: 'Especias, semillas y grano' }, notes: ['pinkPepper', 'cardamom', 'ginger', 'carrotSeed', 'tonka', 'rice'] },
  { id: 'flowers', name: { en: 'Flowers', es: 'Flores' }, notes: ['neroli', 'orangeBlossom', 'jasmine', 'iris'] },
  { id: 'woods', name: { en: 'Woods and roots', es: 'Maderas y raíces' }, notes: ['cedar', 'guaiac', 'sandalwood', 'vetiver', 'birchTar'] },
  { id: 'resins', name: { en: 'Resin, musk and salt', es: 'Resinas, almizcles y sal' }, notes: ['labdanum', 'benzoin', 'whiteMusk', 'suedeMusk', 'ambrette', 'seaSalt'] },
];
