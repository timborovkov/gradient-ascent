// Reads the game's own scripts, so pages and tests always use the same text as the game. Nothing is drawn, so three.js is a stand-in.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '../site/js', f), 'utf8');
const stub = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : stub, apply: () => stub, construct: () => stub, set: () => true });
module.exports = vm.runInNewContext(['data1.js', 'data2.js', 'kit.js', 'labs.js', 'figs.js'].map(src).join('\n;') + '\n;({ WORLDS, PARTS, TOPICS, QUESTS, LIB, DEPTHS, LABS, FIG })', { THREE: stub, document: stub, window: {}, console });
