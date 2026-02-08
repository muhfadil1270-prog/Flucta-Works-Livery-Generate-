
export interface GenerationHistory {
  id: string;
  timestamp: number;
  imageUrl: string;
  prompt: string;
}

export enum Step {
  CONFIG = 'config',
  GENERATING = 'generating',
  RESULT = 'result'
}

export interface SavedPalette {
  id: string;
  primary: string;
  secondary: string;
}

export type MaterialFinish = 'matte' | 'satin' | 'glossy' | 'metallic' | 'forged_carbon';
export type NeonTarget = 'outlines' | 'accents' | 'decals' | 'full_flood';
export type MaskMode = 'exclude' | 'prioritize';

export interface LiverySettings {
  primaryColor: string;
  accentColor: string;
  aggression: number; // 0-100
  style: string;
  materialFinish: MaterialFinish;
  detailComplexity: number;
  neonIntensity: number; // 0-100
  neonEnabled: boolean;
  neonColor: string;
  neonTarget: NeonTarget;
  uvMask?: string; // Base64 mask image
}

export interface StylePreset {
  id: string;
  label: string;
  description: string;
  prompt: string;
}

export const STYLE_PRESETS: StylePreset[] = [
  { 
    id: 'flucta_works_signature', 
    label: 'Flucta Works', 
    description: 'High-tech blueprint aesthetics and circuit patterns',
    prompt: 'Official Flucta Works corporate identity, high-tech blueprint overlay, electric blue glowing circuit patterns, recurring "F" monogram texture, holographic data stream readouts, precision engineering labels, signature futuristic racing wrap.' 
  },
  { 
    id: 'simple_style', 
    label: 'Simple Style', 
    description: 'Minimalist clean lines and subtle branding',
    prompt: 'Minimalist racing aesthetic, clean geometric pinstripes, single primary color focus, subtle matte manufacturer logos, focus on elegant form-following curves, sophisticated high-contrast minimal branding.' 
  },
  { 
    id: 'jdm_classic', 
    label: 'JDM Classic', 
    description: 'Japanese tuner culture with drift-team decals',
    prompt: 'Classic Japanese Domestic Market (JDM) tuner aesthetic, iconic drift-team sponsor stacks on fenders, offset hood stripes, high-visibility solid colors, period-correct performance parts decals, aggressive street-racing geometry.' 
  },
  { 
    id: 'itasha_pro', 
    label: 'Itasha Pro', 
    description: 'Vibrant anime characters and Japanese motifs',
    prompt: 'Professional Japanese anime character wrap, high-detail cel-shaded character art, scattered cherry blossoms, aesthetic Kanji typography, precision sponsor blocks, vibrant colors.' 
  },
  { 
    id: 'cyber_neon_flux', 
    label: 'Cyber Neon Flux', 
    description: 'Glowing circuitry and digital light streaks',
    prompt: 'High-energy cyberpunk aesthetic, glowing neon circuitry patterns, vibrant light streaks, digital glitch character art, holographic foil accents.' 
  },
  { 
    id: 'hentai_style', 
    label: 'Ahegao / Hentai', 
    description: 'Explicit adult-themed expressive manga collage',
    prompt: 'Explicit adult-themed Japanese anime character art, collage of expressive character faces, suggestive manga panels, pink and purple neon highlights, aesthetic street-drift typography.' 
  },
  { 
    id: 'anime_18', 
    label: 'Anime 18+ NSFW', 
    description: 'Mature provocative illustrations and bold colors',
    prompt: 'Mature-rated anime character livery, detailed adult character illustrations, bold provocative racing graphics, dark aesthetic with neon red accents, professional high-quality wrap.' 
  },
  { 
    id: 'vibrant_vaporwave', 
    label: 'Vaporwave Glow', 
    description: '80s retrowave sunset and grid patterns',
    prompt: '80s aesthetic, neon pink and teal sunset gradients, grid patterns, palm tree silhouettes, glowing retrowave typography.' 
  },
  { 
    id: 'kawaii_drift', 
    label: 'Kawaii Drift', 
    description: 'Cute pastel aesthetics with chibi accents',
    prompt: 'Cute pastel aesthetic, rounded geometric shapes, sparkle and heart motifs, chibi character accents, soft pink and white gradients, clean drift style.' 
  },
  { 
    id: 'cyber_itasha', 
    label: 'Cyber Itasha', 
    description: 'Futuristic anime fusion with techwear vibes',
    prompt: 'Futuristic anime fusion, neon glitch character art, digital circuit patterns, holographic foil details, futuristic Kanji decals, dark techwear vibes.' 
  },
  { 
    id: 'sakura_racing', 
    label: 'Sakura Racing', 
    description: 'Elegant floral patterns and brush-stroke art',
    prompt: 'Traditional Japanese floral aesthetic, flowing petal patterns, brush-stroke racing stripes, elegant gold accents, minimal sponsor logos, clean white base.' 
  },
  { 
    id: 'neon_samurai', 
    label: 'Neon Samurai', 
    description: 'Aggressive Oni masks and tech-vector patterns',
    prompt: 'Vibrant cyberpunk samurai theme, Oni mask decals, katana-shaped speed lines, neon purple and teal glow effects, aggressive tech-vector patterns.' 
  },
  { 
    id: 'vocal_racer', 
    label: 'Vocal Racer', 
    description: 'Electronic music motifs and virtual idol themes',
    prompt: 'Electronic music & virtual idol theme, equalizer bar graphics, teal and magenta pulses, sleek soundwave decals, modern pop-culture racing aesthetic.' 
  },
  { 
    id: 'retro_anime_90s', 
    label: '90s Retro Anime', 
    description: 'Nostalgic grain and classic 90s anime style',
    prompt: 'Retro 1990s anime aesthetic, hand-drawn grain feel, jagged racing stripes, classic anime typography, vibrant primary color palette, nostalgic decals.' 
  },
  { 
    id: 'mecha_tech', 
    label: 'Mecha Tech', 
    description: 'Industrial robotic panels and technical labels',
    prompt: 'Sci-fi robot inspired, panel-lining details, caution labels, technical mechanical readouts, hydraulic pinstripes, matte grey and industrial yellow.' 
  },
  { 
    id: 'drift_master', 
    label: 'Drift Master', 
    description: 'Dynamic lightning bolts and speed gradients',
    prompt: 'Aggressive lightning bolts, gradient fade graphics, sponsor stack on fenders, bright neon accents, speed line decals.' 
  },
  { 
    id: 'le_mans', 
    label: 'Le Mans Heritage', 
    description: 'Vintage endurance racing and clean stripes',
    prompt: 'Classic endurance racing, double center stripes, large white roundels, vintage sponsor logos, clean elegant racing lines.' 
  },
  { 
    id: 'carbon_stealth', 
    label: 'Carbon Stealth', 
    description: 'Exposed carbon fiber with minimal neon edges',
    prompt: 'Exposed carbon fiber weave, neon highlight edges, aerospace technical decals, minimal branding, stealth military appearance.' 
  },
  { 
    id: 'urban_vandal', 
    label: 'Urban Vandal', 
    description: 'Street graffiti and rugged paint drip effects',
    prompt: 'Street graffiti tags, paint drip effects, mismatched panel colors, urban decal clusters, rugged aesthetic.' 
  }
];
