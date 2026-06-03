const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const paletteGrid = document.getElementById('paletteGrid');
const cssOutput = document.getElementById('cssOutput');
const colorCountInput = document.getElementById('colorCount');
const formatSelect = document.getElementById('formatSelect');

const formatters = {
  hex: (color) => color.hex,
  rgb: ({ r, g, b }) => `rgb(${r}, ${g}, ${b})`,
  hsl: ({ h, s, l }) => `hsl(${h}, ${s}%, ${l}%)`,
};

function randomColor() {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  const hsl = rgbToHsl(r, g, b);
  return { r, g, b, h: hsl.h, s: hsl.s, l: hsl.l, hex: rgbToHex(r, g, b) };
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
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

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function createPalette(count) {
  return Array.from({ length: count }, () => randomColor());
}

function buildPaletteCard(color, index, format) {
  const value = formatters[format](color);
  const card = document.createElement('article');
  card.className = 'color-card';
  card.innerHTML = `
    <div class="color-swatch" style="background: ${value};"></div>
    <div class="color-meta">
      <p><strong>Color ${index + 1}</strong></p>
      <p>${value}</p>
    </div>
  `;
  return card;
}

function renderPalette(palette, format) {
  paletteGrid.innerHTML = '';
  palette.forEach((color, index) => {
    const card = buildPaletteCard(color, index, format);
    paletteGrid.appendChild(card);
  });
}

function buildCssVariables(palette, format) {
  return palette
    .map((color, index) => {
      const value = formatters[format](color);
      return `--theme-color-${index + 1}: ${value};`;
    })
    .join('\n');
}

function updateOutput(palette, format) {
  cssOutput.textContent = `:root {\n${buildCssVariables(palette, format)}\n}`;
}

function generateAndRender() {
  const count = Number(colorCountInput.value) || 5;
  const format = formatSelect.value;
  const palette = createPalette(count);
  renderPalette(palette, format);
  updateOutput(palette, format);
  return palette;
}

function copyCssVariables() {
  const text = cssOutput.textContent;
  navigator.clipboard
    .writeText(text)
    .then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy CSS Variables';
      }, 1400);
    })
    .catch(() => {
      copyBtn.textContent = 'Copy Failed';
      setTimeout(() => {
        copyBtn.textContent = 'Copy CSS Variables';
      }, 1400);
    });
}

generateBtn.addEventListener('click', generateAndRender);
copyBtn.addEventListener('click', copyCssVariables);

document.addEventListener('DOMContentLoaded', () => {
  generateAndRender();
});
