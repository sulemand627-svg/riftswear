export type ColorId = 'black' | 'grey' | 'olive' | 'blue' | 'white';
export type SleeveType = 'half' | 'full';
export type ShirtSize = 'S' | 'M' | 'L' | 'XL';
export type LightingPresetId = 'spotlight' | 'gold' | 'studio';
export type CameraPresetId = 'front' | 'quarter' | 'back' | 'detail';

export interface CompressionColor {
  id: ColorId;
  label: string;
  displayName: string;
  swatchHex: string;
  pbrHex: string;
  seamHex: string;
  sheenHex: string;
  roughness: number;
  sheen: number;
  ringHex: string;
  glowRgba: string;
  image: string;
  skuCode: string;
  note: string;
  description: string;
  highlights: string[];
  rating: number;
  reviewCount: number;
}

export interface CartItem {
  key: string;
  colorId: ColorId;
  colorName: string;
  sleeve: SleeveType;
  size: ShirtSize;
  price: number;
  quantity: number;
  image: string;
}

export interface AthleteReview {
  id: string;
  name: string;
  role: string;
  city: string;
  verifiedVariant: string;
  quote: string;
}

export const HERO_ATHLETE_IMAGE =
  '/src/assets/images/hero_athlete_gym_1796610373970.jpg';

export const UNIT_PRICE_PKR = 2500;
export const BUNDLE_SIZE = 3;
export const BUNDLE_DISCOUNT_PKR = 900; // 3 shirts = PKR 6,600 instead of 7,500
export const FREE_DELIVERY_THRESHOLD_PKR = 5000;

export const SIZES: ShirtSize[] = ['S', 'M', 'L', 'XL'];

export const LIGHTING_PRESETS: {
  id: LightingPresetId;
  label: string;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  fillColor: string;
  fillIntensity: number;
  bgHex: string;
}[] = [
  {
    id: 'spotlight',
    label: 'Gym Spotlight',
    keyColor: '#fff2dc',
    keyIntensity: 2.9,
    rimColor: '#e6c15c',
    rimIntensity: 3.1,
    hemiSky: '#7d8ba1',
    hemiGround: '#1a1510',
    hemiIntensity: 0.75,
    fillColor: '#6f85a6',
    fillIntensity: 0.85,
    bgHex: '#08080b',
  },
  {
    id: 'gold',
    label: 'Gold Rim',
    keyColor: '#f8dba0',
    keyIntensity: 2.4,
    rimColor: '#ffd466',
    rimIntensity: 4.4,
    hemiSky: '#4a4337',
    hemiGround: '#14100a',
    hemiIntensity: 0.55,
    fillColor: '#b38d38',
    fillIntensity: 0.9,
    bgHex: '#090807',
  },
  {
    id: 'studio',
    label: 'Cool Studio',
    keyColor: '#f5f8ff',
    keyIntensity: 3.1,
    rimColor: '#9ac1f0',
    rimIntensity: 2.9,
    hemiSky: '#b7c9e2',
    hemiGround: '#1c2026',
    hemiIntensity: 1.0,
    fillColor: '#cbd9ed',
    fillIntensity: 1.05,
    bgHex: '#090b0f',
  },
];

export const CAMERA_PRESETS: {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}[] = [
  { id: 'front', label: 'Front', position: [0, 0.28, 3.05], target: [0, 0.14, 0] },
  { id: 'quarter', label: '3/4 View', position: [1.85, 0.42, 2.45], target: [0, 0.14, 0] },
  { id: 'back', label: 'Back', position: [0, 0.3, -3.05], target: [0, 0.14, 0] },
  { id: 'detail', label: 'Chest & Seam', position: [0.55, 0.55, 1.58], target: [0, 0.42, 0.08] },
];

export const SLEEVE_OPTIONS: {
  id: SleeveType;
  label: string;
  shortLabel: string;
  gsm: string;
  cutNote: string;
}[] = [
  {
    id: 'half',
    label: 'Half Sleeve',
    shortLabel: 'Half',
    gsm: '195 GSM',
    cutNote: 'Raglan athletic shoulder cut for unrestricted press & pull mobility',
  },
  {
    id: 'full',
    label: 'Full Sleeve',
    shortLabel: 'Full',
    gsm: '220 GSM',
    cutNote: 'Articulated forearm compression with reinforced flatlock wrist cuffs',
  },
];

export const COMPRESSION_COLORS: CompressionColor[] = [
  {
    id: 'black',
    label: 'Black',
    displayName: 'Obsidian Black',
    swatchHex: '#151518',
    pbrHex: '#1c1d21',
    seamHex: '#2f3037',
    sheenHex: '#4c4636',
    roughness: 0.74,
    sheen: 0.48,
    ringHex: '#D4AF37',
    glowRgba: 'rgba(212, 175, 55, 0.24)',
    image: '/src/assets/images/shirt_obsidian_black_1796610374319.jpg',
    skuCode: 'RW-CMP-BLK',
    note: 'Core matte finish with tonal graphite seams',
    description:
      'Engineered as the foundation of your training rotation. Deep matte obsidian micro-nylon absorbs glare while graduated panel tension locks in chest, shoulder, and lat lines.',
    highlights: [
      '84% micro-nylon / 16% high-recovery elastane',
      'Anti-roll silicone interior hem grip',
      '4-needle reinforced flatlock raglan seams',
      'Zero fade after 100+ cold washes',
    ],
    rating: 4.9,
    reviewCount: 184,
  },
  {
    id: 'grey',
    label: 'Grey',
    displayName: 'Slate Grey',
    swatchHex: '#52565E',
    pbrHex: '#5a5f68',
    seamHex: '#3d4149',
    sheenHex: '#8d94a0',
    roughness: 0.78,
    sheen: 0.52,
    ringHex: '#A1A1AA',
    glowRgba: 'rgba(161, 161, 170, 0.24)',
    image: '/src/assets/images/shirt_slate_grey_1796610375826.jpg',
    skuCode: 'RW-CMP-GRY',
    note: 'Heather steel knit that accentuates upper-body taper',
    description:
      'Balanced contrast heather steel built to catch overhead gym lighting across every contour. Sweat-dispersing hydrophobic weave prevents dark pooling mid-set.',
    highlights: [
      'High-definition overhead light contouring',
      'Rapid-dry hydrophobic inner face',
      'Articulated underarm gusset for clean pull-ups',
      'Breathable micro-interlock 4-way stretch',
    ],
    rating: 4.9,
    reviewCount: 129,
  },
  {
    id: 'olive',
    label: 'Olive Green',
    displayName: 'Olive Green',
    swatchHex: '#3D4430',
    pbrHex: '#434c35',
    seamHex: '#2f3624',
    sheenHex: '#6c7954',
    roughness: 0.76,
    sheen: 0.44,
    ringHex: '#849464',
    glowRgba: 'rgba(132, 148, 100, 0.26)',
    image: '/src/assets/images/shirt_olive_green_1796610376859.jpg',
    skuCode: 'RW-CMP-OLV',
    note: 'Tactical earth tone with anti-glare matte weave',
    description:
      'A muted military olive dyed at the yarn level for rich depth and low sheen. Pairs cleanly with obsidian shorts, joggers, or lifting belts.',
    highlights: [
      'Yarn-dyed tactical olive resists UV & wash fade',
      'Snug second-skin compression across arms',
      'Tagless heat-sealed interior neck print',
      'Odor-resistant antimicrobial knit finish',
    ],
    rating: 4.8,
    reviewCount: 96,
  },
  {
    id: 'blue',
    label: 'Blue',
    displayName: 'Midnight Blue',
    swatchHex: '#1F3A52',
    pbrHex: '#244563',
    seamHex: '#172e43',
    sheenHex: '#4c79a1',
    roughness: 0.72,
    sheen: 0.5,
    ringHex: '#5B8BB4',
    glowRgba: 'rgba(91, 139, 180, 0.26)',
    image: '/src/assets/images/shirt_midnight_blue_1796610377881.jpg',
    skuCode: 'RW-CMP-BLU',
    note: 'Deep steel navy engineered for high-sweat sessions',
    description:
      'Dark steel navy calibrated for conditioning and hypertrophy days alike. Subtle tonal seams trace the upper ribcage to sharpen the V-taper silhouette.',
    highlights: [
      'Cool-touch micro-nylon for intense cardio sets',
      'High-modulus elastane prevents elbow bagging',
      'Contoured side-panel seam geometry',
      'Available in both 195 GSM Half & 220 GSM Full',
    ],
    rating: 4.9,
    reviewCount: 112,
  },
  {
    id: 'white',
    label: 'White',
    displayName: 'Chalk White',
    swatchHex: '#ECECE8',
    pbrHex: '#d9dad7',
    seamHex: '#b9bbb6',
    sheenHex: '#ffffff',
    roughness: 0.8,
    sheen: 0.4,
    ringHex: '#E4E4E7',
    glowRgba: 'rgba(244, 244, 245, 0.22)',
    image: '/src/assets/images/shirt_chalk_white_1796610379021.jpg',
    skuCode: 'RW-CMP-WHT',
    note: 'Opaque double-knit white with zero sheerness under stretch',
    description:
      'Crisp double-knit chalk white that stays completely opaque even under maximum chest and shoulder stretch. Built with bright anti-yellowing fibers.',
    highlights: [
      'Dense double-knit construction prevents sheerness',
      'Stain-release & anti-yellowing fiber finish',
      'Laser-clean neckband maintains tight profile',
      'Precision athletic taper from delts to waist',
    ],
    rating: 4.8,
    reviewCount: 88,
  },
];

export const ATHLETE_REVIEWS: AthleteReview[] = [
  {
    id: 'rev-1',
    name: 'Zainab & Hamza Qureshi',
    role: 'Strength Coach · Ironhouse Gym',
    city: 'Lahore',
    verifiedVariant: 'Obsidian Black · Full Sleeve (L)',
    quote:
      'Replaced imported shirts costing triple the price. Zero hem ride-up on overhead press and the seams still look crisp after three months of 6-day splits.',
  },
  {
    id: 'rev-2',
    name: 'Bilal Afridi',
    role: 'Competitive Powerlifter (83kg)',
    city: 'Islamabad',
    verifiedVariant: 'Slate Grey · Half Sleeve (M)',
    quote:
      'The shoulder raglan cut sits right on the deltoid line without pinching in the bench setup. Heavy enough to feel locked in, cool enough for humid sessions.',
  },
  {
    id: 'rev-3',
    name: 'Saad Mahmood',
    role: 'Hybrid Athlete & Physio',
    city: 'Karachi',
    verifiedVariant: '3-Pack Bundle (Black, Olive, Blue)',
    quote:
      'Ordered the 3-pack on Cash on Delivery and it reached DHA in 36 hours. Chalk White is properly opaque under stretch and Olive looks razor sharp.',
  },
];

export const STORY_CHAPTERS = [
  {
    number: '01',
    kicker: 'Second-Skin Tension',
    title: 'Engineered To Hold Your Frame.',
    body: 'Conventional tees bag out after ten minutes under the bar. Rifts Wear uses an 84/16 high-recovery micro-nylon interlock that delivers balanced compression across the pectorals, lats, and core while rebounding cleanly every wash.',
    statValue: '84 / 16',
    statLabel: 'Nylon-Elastane Ratio',
    colorId: 'black' as ColorId,
  },
  {
    number: '02',
    kicker: 'Articulated Mobility',
    title: 'Zero Drag Through Full Range.',
    body: 'Four-needle flatlock raglan seams trace diagonally around the deltoid capsule instead of across the joint, eliminating friction during heavy incline presses, weighted dips, and high-volume pull-ups.',
    statValue: '4-Way',
    statLabel: 'Omnidirectional Stretch',
    colorId: 'olive' as ColorId,
  },
  {
    number: '03',
    kicker: 'Thermal Discipline',
    title: 'Dry Under Peak Output.',
    body: 'Dual-weight tuning lets you choose 195 GSM Half Sleeve for peak ventilation or 220 GSM Full Sleeve for joint warmth and forearm lock. Hydrophobic yarns pull moisture rapidly to the outer face.',
    statValue: '195–220',
    statLabel: 'GSM Technical Weight',
    colorId: 'blue' as ColorId,
  },
];

export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function calculateBundleDiscount(totalQuantity: number): {
  bundleCount: number;
  discount: number;
  neededForNext: number;
} {
  const bundleCount = Math.floor(totalQuantity / BUNDLE_SIZE);
  const discount = bundleCount * BUNDLE_DISCOUNT_PKR;
  const remainder = totalQuantity % BUNDLE_SIZE;
  const neededForNext = remainder === 0 ? BUNDLE_SIZE : BUNDLE_SIZE - remainder;
  return { bundleCount, discount, neededForNext };
}

export function recommendSize(heightCm: number, weightKg: number): ShirtSize {
  const score = weightKg + (heightCm - 170) * 0.45;
  if (score < 66) return 'S';
  if (score < 78) return 'M';
  if (score < 90) return 'L';
  return 'XL';
}
