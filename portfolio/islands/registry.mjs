import { join } from 'node:path';

export const islandEntries = {
  'craft-motion': import.meta.resolveSync('@site/design/motion'),
  'auth-lab': join(import.meta.dir, 'auth-lab.js'),
  'operations-lab': join(import.meta.dir, 'operations-lab.js'),
  'frontend-lab': join(import.meta.dir, 'frontend-lab.js'),
  'feedback-lab': join(import.meta.dir, 'feedback-lab.jsx'),
};

export const islandLoaderEntry = join(import.meta.dir, 'loader.js');
