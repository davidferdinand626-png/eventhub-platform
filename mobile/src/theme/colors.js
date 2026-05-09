// Zenvy Design System — exact palette from mockups
export const colors = {
  // Backgrounds
  bg:          '#0a0a0f',
  surface:     '#14141e',
  surfaceHigh: '#18181f',
  border:      '#1e1e2e',
  borderSoft:  '#1a1a26',

  // Text
  textPrimary: '#f0efe8',
  textMuted:   '#555570',
  textDim:     '#888890',

  // Accent
  lime:        '#C8FF57',
  limeDim:     '#C8FF5720',
  limeBorder:  '#C8FF5740',

  // Status / tags
  red:         '#ff4d4d',
  redDim:      '#ff4d4d18',
  redBorder:   '#ff4d4d40',
  redText:     '#ff8080',
  purple:      '#c084fc',
  purpleDim:   '#c084fc20',
  purpleBorder:'#c084fc40',
  blue:        '#60a5fa',
  blueDim:     '#60a5fa20',
  blueBorder:  '#60a5fa40',
  orange:      '#f97316',

  // Gradients (as arrays for LinearGradient)
  gradientNightlife: ['#1a0a2e', '#3d1060', '#1a0a2e'],
  gradientMusic:     ['#1a0a10', '#4d0a25', '#1a0508'],
  gradientFood:      ['#0a1a0a', '#1a4d1a', '#0d2d0d'],
  gradientArt:       ['#0a0a1a', '#1a1a50', '#0a0a2a'],
  gradientSports:    ['#051a0a', '#0d4020', '#051a0a'],
  gradientOutdoor:   ['#0a1505', '#1a3a0a', '#0a1505'],
};

export const categoryColor = {
  nightlife: colors.purple,
  music:     colors.lime,
  food:      colors.orange,
  art:       colors.blue,
  sports:    '#34d399',
  outdoor:   '#fb7185',
  campus:    '#fbbf24',
  tech:      '#38bdf8',
};

export const categoryGradient = {
  nightlife: colors.gradientNightlife,
  music:     colors.gradientMusic,
  food:      colors.gradientFood,
  art:       colors.gradientArt,
  sports:    ['#051a0a', '#0d4020', '#051a0a'],
  outdoor:   ['#0a1505', '#1a3a0a', '#0a1505'],
  campus:    ['#1a1505', '#4a3800', '#1a1505'],
  tech:      ['#050a1a', '#0a1a40', '#050a1a'],
};
