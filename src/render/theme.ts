import { staticFile } from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  bg: '#0D0F24',
  bg2: '#171A3A',
  grid: '#232857',
  ink: '#F4F5FF',
  dim: '#8C90C2',
  yellow: '#FFD23F',
  cyan: '#3EC1FF',
  pink: '#FF5C8A',
  green: '#4BE38A',
  purple: '#9B7BFF',
  orange: '#FF9F43',
};

// Token chips cycle through these so neighbouring tokens never share a colour.
export const CHIP = [C.cyan, C.pink, C.yellow, C.green, C.purple, C.orange];

export const FONT = 'Inter, sans-serif';
export const MONO = '"JetBrains Mono", monospace';

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const faces: [string, string, string][] = [
    ['Inter', 'fonts/Inter-SemiBold.otf', '600'],
    ['Inter', 'fonts/Inter-Bold.otf', '700'],
    ['Inter', 'fonts/Inter-ExtraBold.otf', '800'],
    ['Inter', 'fonts/Inter-Black.otf', '900'],
    ['JetBrains Mono', 'fonts/JetBrainsMono-Bold.ttf', '700'],
  ];
  for (const [family, file, weight] of faces) {
    const f = new FontFace(family, `url(${staticFile(file)})`, { weight });
    document.fonts.add(f);
    f.load();
  }
};
