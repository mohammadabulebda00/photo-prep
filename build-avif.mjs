// Bundle the single-thread encoder locally so the offline ZIP also works from file://.
import { build } from 'esbuild';
import { copyFileSync, writeFileSync } from 'node:fs';

const result = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    import factory from '@jsquash/avif/codec/enc/avif_enc.js';
    import wasmBinary from '@jsquash/avif/codec/enc/avif_enc.wasm';
    import { defaultOptions } from '@jsquash/avif/meta.js';
    const ready = factory({ wasmBinary, noInitialRun: true });
    self.onmessage = async ({data: {pixels, quality}}) => {
      try {
        const module = await ready;
        const output = module.encode(new Uint8Array(pixels.data.buffer), pixels.width, pixels.height,
          {...defaultOptions, quality, speed: 8});
        self.postMessage(output ? output.slice() : null);
      } catch { self.postMessage(null); }
    };` },
  bundle: true, write: false, minify: true, loader: { '.wasm': 'binary' },
  define: { 'import.meta.url': '"file:///avif.js"' },
});
writeFileSync('avif-worker.js', '// Generated from @jsquash/avif. See AVIF-LICENSE.txt\nwindow.avifWorkerSource='
  + JSON.stringify(result.outputFiles[0].text) + ';\n');
copyFileSync('node_modules/@jsquash/avif/LICENSE', 'AVIF-LICENSE.txt');
