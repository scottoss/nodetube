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

const build = () => esbuild.build(options).then(() => {
  // bump the version file so clients fetch the new bundle
  require('fs').writeFileSync(
    path.join(__dirname, '..', 'public', 'react', 'version.txt'),
    String(Date.now())
  );
}).catch(() => process.exit(1));

if (watch) {
  esbuild.context(options).then(ctx => ctx.watch());
  console.log('React client watching for changes…');
} else {
  build();
}
