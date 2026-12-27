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
  "realms.js",
  "battle.js",
  "game.js",
  "campaign.js",
  "mixer.js",
  "questions.js",
  "study.js",
  "ui.js",
  "atlas.js"
];
const html = read('main.html')
  .replace('/*STUDY_CSS*/', () => read('study.css'))
  .replace('MENU_AUDIO', asset('menu-loop.mp3'))
  .replace('MUSIC_DATA', asset('ember-loop.mp3'))
  .replace('COVER', asset('cover.png'))
  .replace('/*GAME*/', () => scripts.map(read).join('\n'));

fs.writeFileSync(path.join(__dirname, 'EmberVault.html'), html);
