// Taman Ceria — every tuning number, crop, season and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const STEP = 1 / 60;

/** Seconds of real time in one garden day (shorter with ?daysecs=N). */
export const DAY_SECONDS = 75;

export const SEASON_DAYS = 7;
export const SEASONS = [
  { id: 'spring', name: 'Musim Semi', short: 'SEMI', icon: '🌸', sky: '#aee3f5', grass: '#7ec850', growth: 1.0, rain: 0.25 },
  { id: 'summer', name: 'Musim Panas', short: 'PANAS', icon: '☀️', sky: '#8fd4ff', grass: '#5da83c', growth: 1.15, rain: 0.2 },
  { id: 'autumn', name: 'Musim Gugur', short: 'GUGUR', icon: '🍂', sky: '#f5cf9a', grass: '#c98f3d', growth: 0.9, rain: 0.35 },
  { id: 'winter', name: 'Musim Dingin', short: 'DINGIN', icon: '❄️', sky: '#cfdce8', grass: '#a8b89a', growth: 0.55, rain: 0.45 },
];

/** Crops: grow = days of watered growth to mature, seed = buy price, sell = sale price. */
export const CROPS = [
  { id: 'wortel', name: 'Wortel', emoji: '🥕', grow: 2, seed: 5, sell: 12, yield: 1, seasons: [0, 1, 2, 3], leaf: '#3f9e2e', fruit: '#e8821e', desc: 'Cepat panen, tumbuh di semua musim.' },
  { id: 'tomat', name: 'Tomat', emoji: '🍅', grow: 3, seed: 10, sell: 26, yield: 1, seasons: [0, 1, 2], leaf: '#2f7d24', fruit: '#e33e2b', desc: 'Buah merah segar, favorit pasar.' },
  { id: 'bunga', name: 'Bunga Matahari', emoji: '🌻', grow: 3, seed: 12, sell: 30, yield: 1, seasons: [0, 1, 2], leaf: '#3f8f2a', fruit: '#f2c230', desc: 'Bunga cerah penghibur kebun.' },
  { id: 'jagung', name: 'Jagung', emoji: '🌽', grow: 4, seed: 14, sell: 34, yield: 2, seasons: [0, 1], leaf: '#4a9e2f', fruit: '#f2d54c', desc: 'Panen dua tongkol sekaligus.' },
  { id: 'cabai', name: 'Cabai', emoji: '🌶️', grow: 4, seed: 16, sell: 40, yield: 1, seasons: [1, 2], leaf: '#2f7d24', fruit: '#d92b1f', desc: 'Pedas! Laris saat musim panas.' },
  { id: 'stroberi', name: 'Stroberi', emoji: '🍓', grow: 4, seed: 18, sell: 44, yield: 2, seasons: [0, 1], leaf: '#2e8b25', fruit: '#e83e6b', desc: 'Manis, panen dua buah sekali.' },
  { id: 'labu', name: 'Labu', emoji: '🎃', grow: 5, seed: 22, sell: 58, yield: 1, seasons: [2], leaf: '#3c8a26', fruit: '#e8821e', desc: 'Raksasa musim gugur, harga tinggi.' },
  { id: 'melon', name: 'Melon', emoji: '🍈', grow: 6, seed: 30, sell: 85, yield: 1, seasons: [1], leaf: '#3f9e2e', fruit: '#8fc97a', desc: 'Raja musim panas, paling mahal.' },
];

export const FERTILIZER_PRICE = 8;
export const WEED_CHANCE = 0.1;
export const PEST_CHANCE = 0.08;

export const TOOLS = [
  { id: 'hoe', name: 'Cangkul', key: '1', emoji: '⛏️', desc: 'Gali tanah / cabut gulma' },
  { id: 'seed', name: 'Benih', key: '2', emoji: '🌱', desc: 'Tanam benih terpilih' },
  { id: 'water', name: 'Siram', key: '3', emoji: '💧', desc: 'Siram tanah kering' },
  { id: 'fertilizer', name: 'Pupuk', key: '4', emoji: '💩', desc: 'Pupuk: tumbuh lebih cepat' },
  { id: 'harvest', name: 'Panen', key: '5', emoji: '🧺', desc: 'Panen tanaman matang' },
];

export const GRID = { cols: 7, rows: 4, x: 24, y: 72, plot: 100, gap: 12 };
export const PANEL = { x: 812, y: 72, width: 444, height: 436 };
export const BOTTOM = { x: 24, y: 524, width: 1232, height: 172 };

export const START_COINS = 60;
export const START_SEEDS = { wortel: 3, tomat: 2, bunga: 1 };

export const PALETTE = {
  sky: '#aee3f5',
  hud: '#fff8e6',
  hudBorder: '#d9a441',
  panel: '#fffdf4',
  panelBorder: '#c9a86a',
  text: '#3a2c14',
  muted: '#8a7a5c',
  soilDry: '#8a5a33',
  soilWet: '#5d3a1e',
  soilTilled: '#7a4a26',
  grass: '#7ec850',
  plotBorder: '#5d3a1e',
  button: '#ffcf5c',
  buttonHover: '#ffd97e',
  accent: '#e8821e',
  green: '#4a9e2f',
  red: '#d92b1f',
  blue: '#3a86d8',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export const BEST_KEY = 'taman-ceria.best';
export const MUTE_KEY = 'taman-ceria.muted';
