const fs = require('fs');
fs.writeFileSync('dist-electron/package.json', '{"type": "commonjs"}');
console.log('dist-electron/package.json created');
