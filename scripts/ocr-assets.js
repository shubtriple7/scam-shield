import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const target = 'public/ocr';
const packages = 'node_modules';
const core = join(packages, 'tesseract.js-core');
await mkdir(target, { recursive: true });
const files = await readdir(core);
await Promise.all([
  copyFile(join(packages, 'tesseract.js/dist/worker.min.js'), join(target, 'worker.min.js')),
  copyFile(join(packages, '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'), join(target, 'eng.traineddata.gz')),
  ...files.filter(name => /\.wasm(?:\.js)?$/.test(name)).map(name => copyFile(join(core, name), join(target, name))),
]);
