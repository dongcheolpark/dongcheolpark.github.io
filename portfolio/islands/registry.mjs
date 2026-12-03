import { join } from 'node:path';

export const islandEntries = {
  'craft-motion': join(import.meta.dir, 'craft-motion.js'),
  'auth-lab': join(import.meta.dir, 'auth-lab.js'),
  'operations-lab': join(import.meta.dir, 'operations-lab.js'),
  'frontend-lab': join(import.meta.dir, 'frontend-lab.js'),
  'sonnet-lab': join(import.meta.dir, 'sonnet-lab.js'),
  'sonnet-wireframe': join(import.meta.dir, 'sonnet-wireframe.js'),
  'feedback-lab': join(import.meta.dir, 'feedback-lab.jsx'),
};

export const islandLoaderEntry = join(import.meta.dir, 'loader.js');
