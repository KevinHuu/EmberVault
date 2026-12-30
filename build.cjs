const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, 'src', file), 'utf8');
const asset = file => fs.readFileSync(path.join(__dirname, 'assets', file)).toString('base64');
const scripts = [
  "art.js",
  "map.js",
  "scene.js",
  "ice.js",
  "arsenal.js",
  "signatures.js",
  "realms.js",
  "creatures.js",
  "battle.js",
  "talents.js",
  "game.js",
  "campaign.js",
  "mixer.js",
  "skills.js",
  "elements.js",
  "elites.js",
  "pursuit.js",
  "practice.js",
  "controls.js",
  "ui.js",
  "atlas.js"
];
const tracks = ['ember','frost','eclipse','grove','clock'].map((name,i) =>
  `<script type="application/octet-stream" id="bg-${i+1}">${asset(name+'-loop.mp3')}</script>`
);
const html = read('main.html')
  .replace('/*SKILLS*/', () => read('skills.css') + '\n' + read('adventure.css'))
  .replace('MENU_AUDIO', asset('menu-loop.mp3'))
  .replace('<!--TRACKS-->', () => tracks.join('\n'))
  .replace('COVER', asset('cover.png'))
  .replace('/*GAME*/', () => scripts.map(read).join('\n'));

fs.writeFileSync(path.join(__dirname, 'EmberVault.html'), html);
