/**
 * HSL to HEX Conversion Utility
 * @param {number} h - Hue (0 - 360)
 * @param {number} s - Saturation (0 - 100)
 * @param {number} l - Lightness (0 - 100)
 * @returns {string} HEX Color String (e.g. "#4F46E5")
 */
export function hslToHex(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = x => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * HEX to HSL Conversion Utility
 * @param {string} hex - HEX Color String (e.g. "#4F46E5" or "4F46E5")
 * @returns {{h: number, s: number, l: number}} HSL coordinates
 */
export function hexToHsl(hex) {
  hex = hex.replace(/^#/, '');
  if (hex.length === 3) {
    hex = hex.split('').map(x => x + x).join('');
  }
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

// Harmony Generator functions
export function complementary(hex) {
  const { h, s, l } = hexToHsl(hex);
  const compH = (h + 180) % 360;
  return [hex, hslToHex(compH, s, l)];
}

export function analogous(hex) {
  const { h, s, l } = hexToHsl(hex);
  const leftH = (h - 30 + 360) % 360;
  const rightH = (h + 30) % 360;
  return [hex, hslToHex(leftH, s, l), hslToHex(rightH, s, l)];
}

export function splitComplementary(hex) {
  const { h, s, l } = hexToHsl(hex);
  const leftH = (h + 150) % 360;
  const rightH = (h + 210) % 360;
  return [hex, hslToHex(leftH, s, l), hslToHex(rightH, s, l)];
}

export function triadic(hex) {
  const { h, s, l } = hexToHsl(hex);
  const h2 = (h + 120) % 360;
  const h3 = (h + 240) % 360;
  return [hex, hslToHex(h2, s, l), hslToHex(h3, s, l)];
}

export function tetradic(hex) {
  const { h, s, l } = hexToHsl(hex);
  const h2 = (h + 60) % 360;
  const h3 = (h + 180) % 360;
  const h4 = (h + 240) % 360;
  return [hex, hslToHex(h2, s, l), hslToHex(h3, s, l), hslToHex(h4, s, l)];
}

export function monochromatic(hex) {
  const { h, s, l } = hexToHsl(hex);
  // Return 5 shades / tints (base lightness in the middle, spaced lightness)
  const l1 = Math.max(12, l - 30);
  const l2 = Math.max(25, l - 15);
  const l3 = l;
  const l4 = Math.min(85, l + 15);
  const l5 = Math.min(96, l + 32);
  return [
    hslToHex(h, s, l1),
    hslToHex(h, s, l2),
    hslToHex(h, s, l3),
    hslToHex(h, s, l4),
    hslToHex(h, s, l5)
  ];
}

/**
 * Combines harmony + neutral colors to return exactly 5 swatches.
 * @param {string} hex - Base HEX color
 * @param {string} harmonyType - Type of harmony
 * @returns {string[]} Exactly 5 HEX colors
 */
export function generatePalette(hex, harmonyType) {
  const { h, s } = hexToHsl(hex);

  // Neutral saturation scales with the base color's own saturation, so a
  // muted/pastel base yields equally subdued neutrals instead of jarring
  // high-saturation accents — keeps the whole palette consistent in feel,
  // not just the single base swatch.
  const neutralSat = Math.min(95, s + 12);
  const neutralLight = hslToHex(h, neutralSat, 94);
  const neutralDark = hslToHex(h, neutralSat, 12);
  const neutralMedium = hslToHex(h, neutralSat, 50);

  let colors = [];
  switch (harmonyType) {
    case 'complementary': {
      const harm = complementary(hex); // base, opposite
      colors = [harm[0], neutralLight, neutralMedium, neutralDark, harm[1]];
      break;
    }
    case 'analogous': {
      const harm = analogous(hex); // base, analogousLeft, analogousRight
      colors = [harm[0], harm[1], harm[2], neutralLight, neutralDark];
      break;
    }
    case 'splitComplementary': {
      const harm = splitComplementary(hex); // base, splitLeft, splitRight
      colors = [harm[0], harm[1], harm[2], neutralLight, neutralDark];
      break;
    }
    case 'triadic': {
      const harm = triadic(hex); // base, triad2, triad3
      colors = [harm[0], harm[1], harm[2], neutralLight, neutralDark];
      break;
    }
    case 'tetradic': {
      const harm = tetradic(hex); // base, tetra2, tetra3, tetra4
      colors = [harm[0], harm[1], harm[2], harm[3], neutralLight];
      break;
    }
    case 'monochromatic': {
      colors = monochromatic(hex); // 5 shades already
      break;
    }
    default:
      colors = monochromatic(hex);
  }
  return colors;
}

/**
 * Generates an array of 9 tint/shade hex values from very light (90% L) to very dark (10% L).
 * @param {string} hex - Base color hex
 * @returns {string[]} Array of 9 hex colors
 */
export function generateTintShadeScale(hex) {
  const { h, s } = hexToHsl(hex);
  const scale = [];
  for (let i = 0; i < 9; i++) {
    const l = 90 - (i * 10); // 90%, 80%, 70%, 60%, 50%, 40%, 30%, 20%, 10%
    scale.push(hslToHex(h, s, l));
  }
  return scale;
}

/**
 * Calculates relative luminance of a HEX color.
 * @param {string} hex - HEX color
 * @returns {number} Relative luminance (0 to 1)
 */
export function getLuminance(hex) {
  hex = hex.replace(/^#/, '');
  if (hex.length === 3) {
    hex = hex.split('').map(x => x + x).join('');
  }
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const a = [r, g, b].map(v => {
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Calculates WCAG contrast ratio between two HEX colors.
 * @param {string} hex1 - First color
 * @param {string} hex2 - Second color
 * @returns {number} Contrast ratio (1 to 21)
 */
export function getContrastRatio(hex1, hex2) {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const ratio = l1 > l2
    ? (l1 + 0.05) / (l2 + 0.05)
    : (l2 + 0.05) / (l1 + 0.05);
  return Math.round(ratio * 100) / 100;
}

/**
 * Checks if the contrast ratio between two colors passes WCAG standards.
 * @param {string} hex1 - First color
 * @param {string} hex2 - Second color
 * @param {string} level - Compliance level ("AA" or "AAA")
 * @returns {boolean} True if compliant
 */
export function passesWCAG(hex1, hex2, level = 'AA') {
  const ratio = getContrastRatio(hex1, hex2);
  if (level === 'AAA') return ratio >= 7.0;
  return ratio >= 4.5;
}

// Category use case presets mapping
export const useCasePresets = {
  ecommerce: {
    harmony: 'analogous',
    hueRange: [140, 220],
  },
  saas: {
    harmony: 'splitComplementary',
    hueRange: [190, 240],
  },
  portfolio: {
    harmony: 'monochromatic',
    hueRange: [0, 360],
  },
  healthcare: {
    harmony: 'analogous',
    hueRange: [160, 210],
  },
  food: {
    harmony: 'triadic',
    hueRange: [15, 55],
  },
  finance: {
    harmony: 'monochromatic',
    hueRange: [200, 240],
  },
  education: {
    harmony: 'triadic',
    hueRange: [0, 360],
  },
  agency: {
    harmony: 'tetradic',
    hueRange: [0, 360],
  }
};

/**
 * Human-readable color naming helper matching Phase 3 specs.
 * @param {string} hex - HEX color
 * @returns {string} Name of the color
 */
export function getColorName(hex) {
  const { h, l } = hexToHsl(hex);

  // Lightness prefix
  let prefix = 'Mid';
  if (l > 70) {
    prefix = 'Light';
  } else if (l < 30) {
    prefix = 'Dark';
  }

  // Hue name
  let hueName = 'red';
  if (h >= 15 && h < 45) hueName = 'orange';
  else if (h >= 45 && h < 70) hueName = 'yellow';
  else if (h >= 70 && h < 100) hueName = 'lime';
  else if (h >= 100 && h < 140) hueName = 'green';
  else if (h >= 140 && h < 165) hueName = 'teal';
  else if (h >= 165 && h < 190) hueName = 'cyan';
  else if (h >= 190 && h < 215) hueName = 'sky';
  else if (h >= 215 && h < 240) hueName = 'blue';
  else if (h >= 240 && h < 265) hueName = 'indigo';
  else if (h >= 265 && h < 290) hueName = 'violet';
  else if (h >= 290 && h < 315) hueName = 'purple';
  else if (h >= 315 && h < 330) hueName = 'pink';
  else if (h >= 330 && h < 345) hueName = 'rose';
  else hueName = 'red'; // Covers h >= 345 || h < 15

  return `${prefix} ${hueName}`;
}

/**
 * Extracts the dominant colors from raw image pixel data using simple
 * color-bucket quantization (no external dependencies required).
 * @param {ImageData} imageData - Canvas ImageData (RGBA) for the image to sample
 * @param {number} numColors - How many dominant colors to return (default 5)
 * @returns {string[]} Array of HEX colors, ordered most → least dominant
 */
export function extractDominantColors(imageData, numColors = 5) {
  const { data } = imageData;
  const bucketSize = 32; // quantization step per channel (256 / 32 = 8 buckets per channel)
  const sampleStride = 4; // sample every 4th pixel for performance on large images
  const buckets = new Map();

  for (let i = 0; i < data.length; i += 4 * sampleStride) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 125) continue; // skip mostly-transparent pixels

    const key = `${Math.floor(r / bucketSize)},${Math.floor(g / bucketSize)},${Math.floor(b / bucketSize)}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.rSum += r;
      bucket.gSum += g;
      bucket.bSum += b;
      bucket.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);

  const toHex = (v) => {
    const hex = Math.round(v).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  const colors = sorted.slice(0, numColors).map(({ rSum, gSum, bSum, count }) => {
    return `#${toHex(rSum / count)}${toHex(gSum / count)}${toHex(bSum / count)}`.toUpperCase();
  });

  // Pad with neutral gray fallbacks if the image had fewer distinct buckets than requested
  while (colors.length < numColors) {
    colors.push('#CCCCCC');
  }

  return colors;
}

/**
 * Dynamic swatch role mapping depending on the active harmony schema.
 * @param {string} harmonyType - Harmony type
 * @param {number} index - Index (0-4)
 * @returns {string} The role name
 */
export function getSwatchRole(harmonyType, index) {
  switch (harmonyType) {
    case 'complementary': {
      const roles = ['Primary', 'Light Neutral', 'Mid Neutral', 'Dark Neutral', 'Complementary Accent'];
      return roles[index];
    }
    case 'tetradic': {
      const roles = ['Primary', 'Accent 1', 'Accent 2', 'Accent 3', 'Light Neutral'];
      return roles[index];
    }
    case 'monochromatic': {
      const roles = ['Dark Accent 2', 'Dark Accent 1', 'Primary', 'Light Accent 1', 'Light Accent 2'];
      return roles[index];
    }
    case 'analogous':
    case 'splitComplementary':
    case 'triadic':
    default: {
      const roles = ['Primary', 'Accent 1', 'Accent 2', 'Light Neutral', 'Dark Neutral'];
      return roles[index];
    }
  }
}
