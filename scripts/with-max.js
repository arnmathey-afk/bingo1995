// Lance une commande avec BINGO_MAX réglé, sur Mac comme sur Windows.
// Exemple : node scripts/with-max.js 75 electron .
const { spawn } = require('child_process');
const [max, cmd, ...args] = process.argv.slice(2);
const child = spawn(cmd, args, { stdio: 'inherit', shell: true, env: { ...process.env, BINGO_MAX: max } });
child.on('exit', (code) => process.exit(code ?? 1));
