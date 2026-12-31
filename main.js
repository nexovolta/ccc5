const {
  Plugin,
  PluginSettingTab,
  Setting,
  Platform,
  normalizePath,
} = require('obsidian');

const BATCH_DESKTOP = 24;
const BATCH_MOBILE = 4;
const PLUGIN_FOLDER = 'obsidian-sanctum-fonts';

const [
  NEXSEVKA_UNICODE_RANGE,
  CASCADIA_NORMAL_UNICODE_RANGE,
  CASCADIA_ITALIC_UNICODE_RANGE,
  CAESIUM_NORMAL_UNICODE_RANGE,
  CAESIUM_ITALIC_UNICODE_RANGE,
] = [
  'U+0-2FFF,U+A000-D7FF,U+F900-1FFFF',
  'U+101,U+103,U+105,U+113,U+115,U+117,U+119,U+11B,U+132-133,U+14C-151,U+169,U+16B,U+16D,U+16F,U+171,U+173,U+19B,U+1A0,U+1A0-1A1,U+1A1,U+1B0,U+1B0,U+1CE,U+1D1-1D2,U+1D4,U+1D6,U+1D8,U+1DA,U+1DC-1DD,U+1DF,U+1E01,U+1E1,U+1E15,U+1E17,U+1E19,U+1E1B,U+1E1D,U+1E4C-1E53,U+1E73,U+1E75,U+1E77,U+1E79,U+1E7B,U+1EA-1ED,U+1EA1,U+1EA3,U+1EA5,U+1EA7,U+1EA9,U+1EAB,U+1EAD,U+1EAF,U+1EB1,U+1EB3,U+1EB5,U+1EB7,U+1EB9,U+1EBB,U+1EBD,U+1EBF,U+1EC1,U+1EC3,U+1EC5,U+1EC7,U+1ECC-1EE3,U+1EE5,U+1EE7,U+1EE9,U+1EEB,U+1EED,U+1EEF,U+1EF1,U+1FB,U+201,U+203,U+205,U+207,U+20C-20F,U+215,U+217,U+227,U+229-231,U+251-252,U+254,U+259,U+25B,U+262,U+28A,U+28C,U+294-295,U+29F,U+2C6D,U+3B4,U+3BA-3BB,U+3BD,U+3C0,U+3C4,U+3D7,U+402,U+408,U+40B,U+430,U+432-433,U+435,U+438-439,U+43D-43E,U+442-443,U+44A,U+44C-44D,U+44F-451,U+453-455,U+45D-45E,U+491,U+493,U+49B,U+4A3,U+4B3,U+4B7,U+4D1,U+4D3,U+4D7,U+4E3,U+4E5,U+4E7,U+4ED,U+4EF,U+4F,U+4F1,U+4F3,U+61,U+65,U+6F,U+75,U+D2-D6,U+E0-E5,U+E8-EB,U+F2-F6,U+F9-FC;',
  'U+101,U+103,U+105,U+10F,U+111,U+113,U+115,U+117,U+119,U+11B,U+125,U+137,U+13A,U+13C,U+13E,U+142,U+14D,U+14F,U+151,U+155,U+157,U+159,U+169,U+16B,U+16D,U+16F,U+171,U+173,U+186,U+18E,U+190,U+1A0-1A1,U+1A1,U+1B0,U+1B0-1B2,U+1CE,U+1D2,U+1D4,U+1D6,U+1D8,U+1DA,U+1DC,U+1DF,U+1E01,U+1E0B,U+1E0D,U+1E0F,U+1E1,U+1E11,U+1E13,U+1E15,U+1E17,U+1E19,U+1E1B,U+1E1D,U+1E23,U+1E25,U+1E27,U+1E29,U+1E2B,U+1E31,U+1E33,U+1E35,U+1E37,U+1E39,U+1E3B,U+1E3D,U+1E4D,U+1E4F,U+1E51,U+1E53,U+1E59,U+1E5B,U+1E5D,U+1E5F,U+1E73,U+1E75,U+1E77,U+1E79,U+1E7B-1E7C,U+1E7E,U+1E8A,U+1E8C,U+1E9,U+1E96,U+1EA1,U+1EA3,U+1EA5,U+1EA7,U+1EA9,U+1EAB,U+1EAD,U+1EAF,U+1EB,U+1EB1,U+1EB3,U+1EB5,U+1EB7,U+1EB9,U+1EBB,U+1EBD,U+1EBF,U+1EC1,U+1EC3,U+1EC5,U+1EC7,U+1ECD,U+1ECF,U+1ED,U+1ED1,U+1ED3,U+1ED5,U+1ED7,U+1ED9,U+1EDB,U+1EDD,U+1EDF,U+1EE1,U+1EE3,U+1EE5,U+1EE7,U+1EE9,U+1EEB,U+1EED,U+1EEF,U+1EF1,U+1F00-1F07,U+1F10-1F15,U+1F40-1F45,U+1F50-1F57,U+1F70,U+1F72,U+1F78,U+1F7A,U+1F80-1F87,U+1FB,U+1FB0-1FB4,U+1FB6-1FB7,U+1FE0-1FE2,U+1FE6-1FE7,U+201,U+203,U+205,U+207,U+2070,U+2074-2079,U+2080-2089,U+20D,U+20F,U+211,U+213,U+215,U+217,U+21F,U+227,U+229,U+22B,U+22D,U+22F,U+231,U+245,U+251,U+254,U+259,U+25B,U+262,U+26B-26C,U+28A,U+28C,U+2C6D,U+30-39,U+3AC-3AD,U+3B0-3B1,U+3B4-3B5,U+3B8,U+3BA-3BB,U+3BD,U+3BF-3C0,U+3C3-3C5,U+3CB-3CD,U+3D7,U+491,U+493,U+49B,U+4A3,U+4B7,U+4BB,U+4D9,U+4DB,U+4E9,U+4EB,U+56,U+58,U+61,U+64-65,U+68,U+6B-6C,U+6F,U+72,U+75,U+B2-B3,U+B9,U+E0-E5,U+E8-EB,U+F2-F6,U+F9-FC;',
  'U+101,U+103,U+105,U+14D,U+14F,U+151,U+175,U+177,U+192,U+1A1,U+1CE,U+1D2,U+1DF,U+1E01,U+1E1,U+1E4D,U+1E4F,U+1E51,U+1E53,U+1E7D,U+1E7F,U+1E81,U+1E83,U+1E85,U+1E87,U+1E89,U+1E8B,U+1E8D,U+1E8F,U+1E98-1E99,U+1EA1,U+1EA3,U+1EA5,U+1EA7,U+1EA9,U+1EAB,U+1EAD,U+1EAF,U+1EB,U+1EB1,U+1EB3,U+1EB5,U+1EB7,U+1ECD,U+1ECF,U+1ED,U+1ED1,U+1ED3,U+1ED5,U+1ED7,U+1ED9,U+1EDB,U+1EDD,U+1EDF,U+1EE1,U+1EE3,U+1EF,U+1EF3,U+1EF5,U+1EF7,U+1EF9,U+1FB,U+1FE4-1FE5,U+201,U+203,U+20D,U+20F,U+227,U+22B,U+22D,U+22F,U+231,U+233,U+251-252,U+259,U+25B-25C,U+26,U+261,U+28A,U+28C,U+292,U+294,U+3BC,U+3C0-3C1,U+3C4,U+3C7,U+404,U+42D,U+431-432,U+434,U+437,U+43B,U+43D,U+443,U+445,U+44A,U+44C-44F,U+452,U+454-455,U+45B,U+45E,U+491,U+4DF,U+4EC-4ED,U+4EF,U+4F1,U+4F3,U+61,U+6F,U+71,U+76-79,U+E0-E5,U+F0,U+F2-F6,U+FD,U+FF;',
  'U+113,U+115,U+117,U+119,U+11B-11C,U+11E,U+120,U+122,U+124,U+128,U+12A,U+12C,U+12E,U+130-134,U+139,U+13B,U+13D,U+142-148,U+14A-151,U+155,U+157,U+159,U+15B,U+15D,U+15F,U+161-162,U+164,U+176-178,U+186,U+190-192,U+19D,U+1A0-1A1,U+1B1,U+1CD-1CF,U+1D1-1D2,U+1DE-1E1,U+1E00-1E01,U+1E03,U+1E05,U+1E07,U+1E15,U+1E17,U+1E19,U+1E1B,U+1E1D-1E20,U+1E22,U+1E24,U+1E26,U+1E28,U+1E2A,U+1E2C,U+1E2E,U+1E36,U+1E38,U+1E3A,U+1E3C,U+1E44-1E53,U+1E55,U+1E57,U+1E59,U+1E5B,U+1E5D,U+1E5F,U+1E6,U+1E61,U+1E63,U+1E65,U+1E67,U+1E69-1E6A,U+1E6C,U+1E6E,U+1E70,U+1E8E-1E8F,U+1E99,U+1E9E,U+1EA-1ED,U+1EA0-1EB7,U+1EB9,U+1EBB,U+1EBD,U+1EBF,U+1EC1,U+1EC3,U+1EC5,U+1EC7-1EC8,U+1ECA,U+1ECC-1EE3,U+1EF2-1EF9,U+1F20-1F27,U+1F4,U+1F74,U+1F8-1FB,U+1F90-1F97,U+1FC2-1FC4,U+1FC6-1FC7,U+1FE4-1FE5,U+200-203,U+205,U+207-208,U+2070,U+2074-2079,U+2080-2089,U+20A,U+20C-20F,U+211,U+213,U+219-21A,U+21E,U+226-227,U+229-233,U+237,U+252,U+259,U+26,U+262-263,U+269-26A,U+272,U+28B,U+30-39,U+3AE,U+3B2-3B3,U+3B6-3B7,U+3BC,U+3BE,U+3C1-3C2,U+3C6-3C8,U+402,U+408,U+40B,U+41,U+46-4A,U+4C,U+4E-4F,U+51,U+54,U+59,U+61-62,U+65-66,U+6E-70,U+72-73,U+79,U+B2-B3,U+B9,U+C0-C5,U+CC-CF,U+D1-D6,U+DD,U+DF-E5,U+E8-EB,U+F0-F6,U+FD-105;',
].map(range => range.replace(/;$/, ''));

const SANCTUM_FONT_FAMILIES = [
  {
    key: 'caesium',
    folder: 'Caesium',
    faces: [
      {
        family: 'Caesium',
        file: 'exported/static/Caesium-Bold.ttf',
        weight: '700',
        style: 'normal',
        unicodeRange: CAESIUM_NORMAL_UNICODE_RANGE,
      },
      {
        family: 'Caesium',
        file: 'exported/static/Caesium-BoldItalic.ttf',
        weight: '700',
        style: 'italic',
        unicodeRange: CAESIUM_ITALIC_UNICODE_RANGE,
      },
      {
        family: 'Caesium',
        file: 'exported/static/Caesium-Medium.ttf',
        weight: '400',
        style: 'normal',
        unicodeRange: CAESIUM_NORMAL_UNICODE_RANGE,
      },
      {
        family: 'Caesium',
        file: 'exported/static/Caesium-MediumItalic.ttf',
        weight: '400',
        style: 'italic',
        unicodeRange: CAESIUM_ITALIC_UNICODE_RANGE,
      },
    ],
  },
  {
    key: 'cascadia',
    folder: 'Cascadia',
    faces: [
      {
        family: 'Cascadia',
        file: 'static/CascadiaCode-Bold.ttf',
        weight: '700',
        style: 'normal',
        unicodeRange: CASCADIA_NORMAL_UNICODE_RANGE,
      },
      {
        family: 'Cascadia',
        file: 'old/static/CascadiaCodeItalic-BoldItalic.ttf',
        weight: '700',
        style: 'italic',
        unicodeRange: CASCADIA_ITALIC_UNICODE_RANGE,
      },
      {
        family: 'Cascadia',
        file: 'Cascadia.ttf',
        weight: '400',
        style: 'normal',
        unicodeRange: CASCADIA_NORMAL_UNICODE_RANGE,
      },
      {
        family: 'Cascadia',
        file: 'old/static/CascadiaCodeItalic-Italic.ttf',
        weight: '400',
        style: 'italic',
        unicodeRange: CASCADIA_ITALIC_UNICODE_RANGE,
      },
      {
        family: 'Cascadia Code',
        file: 'static/CascadiaCodePL-Bold.ttf',
        weight: '700',
        style: 'normal',
        unicodeRange: CASCADIA_NORMAL_UNICODE_RANGE,
      },
      {
        family: 'Cascadia Code',
        file: 'static/CascadiaCodePL-BoldItalic.ttf',
        weight: '700',
        style: 'italic',
        unicodeRange: CASCADIA_ITALIC_UNICODE_RANGE,
      },
      {
        family: 'Cascadia Code',
        file: 'static/CascadiaCodePL-Regular.ttf',
        weight: '400',
        style: 'normal',
        unicodeRange: CASCADIA_NORMAL_UNICODE_RANGE,
      },
      {
        family: 'Cascadia Code',
        file: 'static/CascadiaCodePL-Italic.ttf',
        weight: '400',
        style: 'italic',
        unicodeRange: CASCADIA_ITALIC_UNICODE_RANGE,
      },
    ],
  },
  {
    key: 'nexsevka',
    folder: 'Nexsevka',
    faces: [
      {
        family: 'Nexsevka',
        file: 'WOFF2-Unhinted/Nexsevka-Medium.woff2',
        weight: '400',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'Nexsevka',
        file: 'WOFF2-Unhinted/Nexsevka-MediumItalic.woff2',
        weight: '400',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'Nexsevka',
        file: 'WOFF2-Unhinted/Nexsevka-Bold.woff2',
        weight: '700',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'Nexsevka',
        file: 'WOFF2-Unhinted/Nexsevka-BoldItalic.woff2',
        weight: '700',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
    ],
  },
  {
    key: 'nexsevkaPropo',
    folder: 'NexsevkaPropo',
    faces: [
      {
        family: 'NexsevkaPropo',
        file: 'WOFF2-Unhinted/NexsevkaPropo-Medium.woff2',
        weight: '400',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'NexsevkaPropo',
        file: 'WOFF2-Unhinted/NexsevkaPropo-MediumItalic.woff2',
        weight: '400',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'NexsevkaPropo',
        file: 'WOFF2-Unhinted/NexsevkaPropo-Bold.woff2',
        weight: '700',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'NexsevkaPropo',
        file: 'WOFF2-Unhinted/NexsevkaPropo-BoldItalic.woff2',
        weight: '700',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
    ],
  },
  {
    key: 'juliaMono',
    folder: 'JuliaMono',
    faces: [
      {
        family: 'JuliaMono',
        file: 'JuliaMono-Light.ttf',
        weight: '300',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-LightItalic.ttf',
        weight: '300',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-Regular.ttf',
        weight: '400',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-RegularItalic.ttf',
        weight: '400',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-Medium.ttf',
        weight: '500',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-MediumItalic.ttf',
        weight: '500',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-SemiBold.ttf',
        weight: '600',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-SemiBoldItalic.ttf',
        weight: '600',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-Bold.ttf',
        weight: '700',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-BoldItalic.ttf',
        weight: '700',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-ExtraBold.ttf',
        weight: '800',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-ExtraBoldItalic.ttf',
        weight: '800',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-ExtraBold.ttf',
        weight: '900',
        style: 'normal',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
      {
        family: 'JuliaMono',
        file: 'JuliaMono-ExtraBoldItalic.ttf',
        weight: '900',
        style: 'italic',
        unicodeRange: NEXSEVKA_UNICODE_RANGE,
      },
    ],
  },
];

const SANCTUM_FONT_STACK_TAIL = [
  'edenia hanguls',
  'edenia hangul',
  'edenia kana q',
  'edenia kana qv',
  'edenia kana qh',
  'edenia kana t',
  'edenia kana h',
  'edenia kana',
  'edenia yi q',
  'edenia yi qv',
  'edenia yi qh',
  'edenia yi t',
  'edenia yi h',
  'edenia yi',
  'edenia cjk h',
  'edenia cjk',
  'FlopDesignFont',
  'MKanaPlus',
  'Plangothic P1',
  'Plangothic P2',
  'monospace',
];

const DEFAULT_SETTINGS = {
  sanctumFonts: {
    caesium: true,
    cascadia: true,
    nexsevka: true,
    nexsevkaPropo: true,
    juliaMono: true,
    proportional: true,
  },
};

/** Merge saved Sanctum font preferences with defaults. */
function normalizeSettings(raw) {
  const out = {sanctumFonts: {...DEFAULT_SETTINGS.sanctumFonts}};
  if (!raw || typeof raw !== 'object') return out;

  if (raw.sanctumFonts && typeof raw.sanctumFonts === 'object') {
    for (const key of Object.keys(DEFAULT_SETTINGS.sanctumFonts)) {
      if (typeof raw.sanctumFonts[key] === 'boolean') {
        out.sanctumFonts[key] = raw.sanctumFonts[key];
      }
    }
  }
  return out;
}

function sanctumFontFaces(settings) {
  const faces = [];
  for (const group of SANCTUM_FONT_FAMILIES) {
    if (!settings[group.key]) continue;
    for (const face of group.faces) {
      faces.push({
        ...face,
        file: normalizePath(`fonts/${group.folder}/${face.file}`),
      });
    }
  }
  return faces;
}

function sanctumFontStack(settings, useMonospaceFamily) {
  const families = [];
  const fontSettings = settings.sanctumFonts;
  if (fontSettings.caesium) families.push('Caesium');
  if (fontSettings.cascadia) families.push('Cascadia', 'Cascadia Code');

  const preferredKey =
    useMonospaceFamily ? 'nexsevka'
    : fontSettings.proportional ? 'nexsevkaPropo'
    : 'nexsevka';
  const fallbackKey =
    preferredKey === 'nexsevka' ? 'nexsevkaPropo' : 'nexsevka';
  if (fontSettings[preferredKey]) {
    families.push(preferredKey === 'nexsevka' ? 'Nexsevka' : 'NexsevkaPropo');
  } else if (fontSettings[fallbackKey]) {
    families.push(fallbackKey === 'nexsevka' ? 'Nexsevka' : 'NexsevkaPropo');
  }

  if (fontSettings.juliaMono) families.push('JuliaMono');
  return families
    .concat(SANCTUM_FONT_STACK_TAIL)
    .map(family => `"${family}"`)
    .join(', ');
}

function nodeFs() {
  try {
    return {fs: require('fs'), path: require('path')};
  } catch (_) {
    return null;
  }
}

class SanctumFontsSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  async _set(path, value) {
    let cur = this.plugin.settings;
    for (let i = 0; i < path.length - 1; i++) cur = cur[path[i]];
    cur[path[path.length - 1]] = value;
    await this.plugin.saveSettings();
    await this.plugin.reloadFaces();
    this.display();
  }

  display() {
    const {containerEl} = this;
    const settingsWindow =
      containerEl.ownerDocument && containerEl.ownerDocument.defaultView;
    if (settingsWindow) this.plugin.registerWindow(settingsWindow);
    const s = this.plugin.settings;
    containerEl.empty();
    containerEl.createEl('h2', {text: 'Sanctum fonts'});
    containerEl.createEl('h3', {text: 'Sanctum font families'});
    for (const [key, title, description] of [
      ['caesium', 'Caesium', "Load Caesium with Sanctum's Unicode subsets"],
      [
        'cascadia',
        'Cascadia',
        "Load Cascadia and Cascadia Code with Sanctum's Unicode subsets",
      ],
      ['nexsevka', 'Nexsevka', "Load Nexsevka with Sanctum's Unicode subset"],
      [
        'nexsevkaPropo',
        'Nexsevka Propo',
        "Load Nexsevka Propo with Sanctum's Unicode subset",
      ],
      [
        'juliaMono',
        'JuliaMono',
        "Load local JuliaMono weights with Sanctum's Unicode subset",
      ],
    ]) {
      new Setting(containerEl)
        .setName(title)
        .setDesc(description)
        .addToggle(toggle =>
          toggle
            .setValue(s.sanctumFonts[key])
            .onChange(v => this._set(['sanctumFonts', key], v)),
        );
    }

    new Setting(containerEl)
      .setName('Proportional glyphs')
      .setDesc(
        "Use Nexsevka Propo for text instead of Nexsevka and enable Caesium's pwid OpenType feature.",
      )
      .addToggle(toggle =>
        toggle
          .setValue(s.sanctumFonts.proportional)
          .onChange(v => this._set(['sanctumFonts', 'proportional'], v)),
      );
  }
}

module.exports = class SanctumFontsPlugin extends Plugin {
  async onload() {
    this.settings = normalizeSettings(await this.loadData());
    this._windowStates = new Map();
    this._pendingWindowDocs = new WeakSet();
    this.addSettingTab(new SanctumFontsSettingTab(this.app, this));

    const adapter = this.app.vault.adapter;
    const relPlugin = normalizePath(
      this.manifest.dir
        || `${this.app.vault.configDir}/plugins/${this.manifest.id || PLUGIN_FOLDER}`,
    );
    const mobile = !!(Platform.isMobile || !Platform.isDesktopApp);
    this._loadCtx = {
      adapter,
      relPlugin,
      mobile,
      batch: mobile ? BATCH_MOBILE : BATCH_DESKTOP,
      node: mobile ? null : nodeFs(),
      pluginAbs: '',
    };
    if (this._loadCtx.node) {
      const base =
        typeof adapter.getBasePath === 'function' ?
          adapter.getBasePath()
        : adapter.basePath || '';
      this._loadCtx.pluginAbs =
        base ? this._loadCtx.node.path.join(base, relPlugin) : relPlugin;
    }

    this.registerEvent(
      this.app.workspace.on('window-open', (_workspaceWindow, win) => {
        this.registerWindow(win);
      }),
    );
    this.registerEvent(
      this.app.workspace.on('window-close', (_workspaceWindow, win) => {
        this.unregisterWindow(win);
      }),
    );

    const windows = new Set();
    if (document.defaultView) windows.add(document.defaultView);
    this.app.workspace.iterateAllLeaves(leaf => {
      const leafDocument = leaf.containerEl && leaf.containerEl.ownerDocument;
      if (leafDocument && leafDocument.defaultView) {
        windows.add(leafDocument.defaultView);
      }
    });
    for (const win of windows) this.createWindowState(win);

    await this.reloadFaces();
  }

  async onunload() {
    await this.clearLoadedFaces();
    this.restoreSanctumFontStyles();
    this._windowStates.clear();
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  createWindowState(win) {
    const doc = win && win.document;
    if (!doc) return null;
    if (!doc.body) {
      if (doc.readyState === 'loading' && !this._pendingWindowDocs.has(doc)) {
        this._pendingWindowDocs.add(doc);
        doc.addEventListener(
          'DOMContentLoaded',
          () => {
            this._pendingWindowDocs.delete(doc);
            this.registerWindow(win);
          },
          {once: true},
        );
      }
      return null;
    }

    const existing = this._windowStates.get(doc);
    if (existing) return existing;

    const properties = [
      '--font-text-theme',
      '--font-interface-theme',
      '--font-monospace-theme',
      '--font-text',
      '--font-interface',
      '--font-monospace',
      'font-family',
      'font-variant-east-asian',
    ];
    const styleSnapshot = new Map(
      properties.map(property => [
        property,
        {
          value: doc.body.style.getPropertyValue(property),
          priority: doc.body.style.getPropertyPriority(property),
        },
      ]),
    );
    const state = {win, doc, faces: [], styleSnapshot};
    this._windowStates.set(doc, state);
    return state;
  }

  registerWindow(win) {
    const doc = win && win.document;
    if (!doc) return;
    const alreadyRegistered = this._windowStates.has(doc);
    const state = this.createWindowState(win);
    if (!state) return;
    this.updateSanctumFontStyles(state);

    const ctx = this._loadCtx;
    if (!ctx || alreadyRegistered) return;
    return this.loadFacesIntoWindow(
      state,
      sanctumFontFaces(this.settings.sanctumFonts),
      ctx,
      new Map(),
    )
      .then(({ok, missing, failed}) => {
        console.info(
          `[sanctum-fonts] ready in pop-out window: ${ok} loaded, ${missing} missing, ${failed} failed`,
        );
      })
      .catch(err => {
        console.error(
          '[sanctum-fonts] failed to initialize pop-out fonts',
          err,
        );
      });
  }

  unregisterWindow(win) {
    const doc = win && win.document;
    const state = doc && this._windowStates.get(doc);
    if (!state) return;
    this.clearLoadedFaces(state);
    this.restoreSanctumFontStyles(state);
    this._windowStates.delete(doc);
  }

  updateSanctumFontStyles(state = null) {
    const states = state ? [state] : this._windowStates.values();
    for (const current of states) {
      const body = current.doc.body;
      if (!body) continue;

      const textStack = sanctumFontStack(this.settings, false);
      const monospaceStack = sanctumFontStack(this.settings, true);
      for (const [property, value] of Object.entries({
        '--font-text-theme': textStack,
        '--font-interface-theme': textStack,
        '--font-monospace-theme': monospaceStack,
        '--font-text': textStack,
        '--font-interface': textStack,
        '--font-monospace': monospaceStack,
        'font-family': textStack,
      })) {
        body.style.setProperty(property, value, 'important');
      }

      if (
        this.settings.sanctumFonts.proportional
        && this.settings.sanctumFonts.caesium
      ) {
        body.style.setProperty(
          'font-variant-east-asian',
          'proportional-width',
          'important',
        );
      } else {
        this.restoreSanctumFontStyleProperty(
          current,
          'font-variant-east-asian',
        );
      }
    }
  }

  restoreSanctumFontStyleProperty(state, property) {
    const saved = state.styleSnapshot.get(property);
    if (!saved) return;
    if (saved.value) {
      state.doc.body.style.setProperty(property, saved.value, saved.priority);
    } else {
      state.doc.body.style.removeProperty(property);
    }
  }

  restoreSanctumFontStyles(state = null) {
    const states = state ? [state] : this._windowStates.values();
    for (const current of states) {
      for (const [property, saved] of current.styleSnapshot) {
        if (saved.value) {
          current.doc.body.style.setProperty(
            property,
            saved.value,
            saved.priority,
          );
        } else {
          current.doc.body.style.removeProperty(property);
        }
      }
    }
  }

  async clearLoadedFaces(state = null) {
    const states = state ? [state] : this._windowStates.values();
    for (const current of states) {
      for (const face of current.faces) {
        try {
          current.doc.fonts.delete(face);
        } catch (_) {}
      }
      current.faces = [];
    }
  }

  async reloadFaces() {
    await this.clearLoadedFaces();
    this.updateSanctumFontStyles();
    const ctx = this._loadCtx;
    if (!ctx) return;
    const {relPlugin, mobile, batch} = ctx;
    const wanted = sanctumFontFaces(this.settings.sanctumFonts);
    const states = Array.from(this._windowStates.values());
    const totalFaces = SANCTUM_FONT_FAMILIES.reduce(
      (total, group) => total + group.faces.length,
      0,
    );
    console.info(
      `[sanctum-fonts] loading ${wanted.length}/${totalFaces} faces from ${relPlugin}`
        + ` (${mobile ? 'mobile/adapter' : 'desktop'}; ${states.length} window(s))`,
    );

    const bufferCache = new Map();
    const results = await Promise.all(
      states.map(state =>
        this.loadFacesIntoWindow(state, wanted, ctx, bufferCache, batch),
      ),
    );
    const totals = results.reduce(
      (sum, result) => ({
        ok: sum.ok + result.ok,
        missing: sum.missing + result.missing,
        failed: sum.failed + result.failed,
      }),
      {ok: 0, missing: 0, failed: 0},
    );
    console.info(
      `[sanctum-fonts] ready: ${totals.ok} loaded, ${totals.missing} missing, ${totals.failed} failed across ${states.length} window(s)`,
    );
  }

  async readFace(file, ctx) {
    const {adapter, relPlugin, node, pluginAbs} = ctx;
    if (node && pluginAbs) {
      const abs = node.path.join(pluginAbs, file);
      try {
        if (node.fs.existsSync(abs)) {
          const nodeBuf = node.fs.readFileSync(abs);
          return nodeBuf.buffer.slice(
            nodeBuf.byteOffset,
            nodeBuf.byteOffset + nodeBuf.byteLength,
          );
        }
      } catch (_) {}
    }
    const rel = normalizePath(`${relPlugin}/${file}`);
    if (typeof adapter.readBinary !== 'function') return null;
    try {
      if (
        typeof adapter.exists === 'function'
        && !(await adapter.exists(rel))
      ) {
        return null;
      }
      return await adapter.readBinary(rel);
    } catch (_) {
      return null;
    }
  }

  async loadFacesIntoWindow(
    state,
    wanted,
    ctx,
    bufferCache,
    batch = ctx.batch,
  ) {
    const FontFaceConstructor = state.win.FontFace;
    if (typeof FontFaceConstructor !== 'function') {
      throw new Error('FontFace is unavailable in this Obsidian window.');
    }

    let ok = 0;
    let missing = 0;
    let failed = 0;
    const loadOne = async f => {
      let bufferPromise = bufferCache.get(f.file);
      if (!bufferPromise) {
        bufferPromise = this.readFace(f.file, ctx);
        bufferCache.set(f.file, bufferPromise);
      }
      const buf = await bufferPromise;
      if (!buf) {
        missing++;
        if (missing <= 5) {
          console.warn(`[sanctum-fonts] missing ${f.file}`);
        }
        return;
      }
      try {
        const descriptors = {
          style: f.style || 'normal',
          weight: f.weight || 'normal',
          display: 'swap',
        };
        if (f.unicodeRange) descriptors.unicodeRange = f.unicodeRange;
        const face = new FontFaceConstructor(f.family, buf, descriptors);
        await face.load();
        state.doc.fonts.add(face);
        state.faces.push(face);
        ok++;
      } catch (err) {
        failed++;
        if (failed <= 5) {
          console.warn(`[sanctum-fonts] fail ${f.file}`, err);
        }
      }
    };

    for (let i = 0; i < wanted.length; i += batch) {
      await Promise.all(wanted.slice(i, i + batch).map(loadOne));
    }
    return {ok, missing, failed};
  }
};
