// Rebuilds the list of files that sw.js saves for offline play, and bumps its version.
// Run from the repo root after adding or changing a game:   node tools/offline-files.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const skip = /^(\.git|api|tools|node_modules)(\/|$)|(^|\/)\.|\.md$|^LICENSE$|^vercel\.json$|^sw\.js$/;
const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(path.join(root, dir)).sort()) {
    const rel = dir ? dir + '/' + name : name;
    if (skip.test(rel)) continue;
    if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel);
    else files.push(rel);
  }
})('');
const urls = files.map(f => f === 'index.html' ? '/' : '/' + f.replace(/(^|\/)index\.html$/, '$1'));
const sw = path.join(root, 'sw.js');
let src = fs.readFileSync(sw, 'utf8');
src = src.replace(/\/\* FILES START \*\/[\s\S]*?\/\* FILES END \*\//,
  '/* FILES START */\n' + urls.map(u => '  ' + JSON.stringify(u)).join(',\n') + '\n  /* FILES END */');
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
src = src.replace(/const VERSION = '[^']*'/, `const VERSION = 'v${stamp}'`);
fs.writeFileSync(sw, src);
console.log('sw.js now saves ' + urls.length + ' files for offline play (version v' + stamp + ').');
