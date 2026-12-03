/**
 * Bundles the React client (client/index.jsx) into public/react/app.js.
 * Usage: node scripts/build-react.js [--watch]
 */
const esbuild = require('esbuild');
const path = require('path');

const watch = process.argv.includes('--watch');

const options = {
  entryPoints: [path.join(__dirname, '..', 'client', 'index.jsx')],
  bundle: true,
  outfile: path.join(__dirname, '..', 'public', 'react', 'app.js'),
  jsx: 'automatic',
  format: 'iife',
  target: ['es2019'],
  sourcemap: watch ? 'inline' : false,
  logLevel: 'info',
  define: { 'process.env.NODE_ENV': '"development"' }
};

if (watch) {
  esbuild.context(options).then(ctx => ctx.watch());
  console.log('React client watching for changes…');
} else {
  esbuild.build(options).catch(() => process.exit(1));
}
