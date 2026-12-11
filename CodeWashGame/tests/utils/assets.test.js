// Garde-fou de la feature performance : après la conversion des GIF en WebP et
// des musiques en OGG, chaque chemin .webp ou .ogg écrit dans le code doit pointer
// vers un fichier qui existe dans public/. Voir docs/adr/0005-performance-assets.md.
// Les autres formats ont déjà des chemins cassés connus (A-12, A-17, B-10) :
// ils ne sont pas vérifiés ici.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getBGMManager } from '../../src/utils/soundManager.js';
import { hasAssets } from '../helpers/hasAssets.js';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

// Tous les fichiers .js et .jsx de src/, sous-dossiers compris.
const sourceFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.jsx?$/.test(entry.name) ? [path] : [];
  });

// Chemins écrits en dur, entre guillemets simples : 'assets/....webp'
const ASSET_PATH = /'(assets\/[^'$`]+\.(?:webp|gif|ogg))'/g;

const assetPaths = sourceFiles(resolve(projectDir, 'src')).flatMap((file) =>
  [...readFileSync(file, 'utf8').matchAll(ASSET_PATH)].map((m) => m[1]),
);

// Le fichier existe et n'est pas vide (une conversion coupée laisse un fichier de 0 octet).
const isUsable = (path) => {
  const file = resolve(projectDir, 'public', path);
  return existsSync(file) && statSync(file).size > 0;
};

const allPublicFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? allPublicFiles(path) : [path];
  });

describe('fichiers d’images et de sons', () => {
  it('trouve bien des chemins dans le code (le test vérifie quelque chose)', () => {
    expect(assetPaths.length).toBeGreaterThan(30);
  });

  it.skipIf(!hasAssets)(
    'chaque chemin .webp ou .ogg écrit dans le code existe dans public/ et n’est pas vide',
    () => {
      const missing = assetPaths.filter((path) => !isUsable(path));
      expect(missing).toEqual([]);
    },
  );

  it('il ne reste plus de GIF, ni dans le code ni dans public/', () => {
    expect(assetPaths.filter((p) => p.endsWith('.gif'))).toEqual([]);
    const gifs = allPublicFiles(resolve(projectDir, 'public')).filter((p) =>
      p.endsWith('.gif'),
    );
    expect(gifs).toEqual([]);
  });

  it.skipIf(!hasAssets)(
    'les 6 musiques de fond sont en OGG et existent',
    () => {
      const { tracks } = getBGMManager();
      expect(tracks).toHaveLength(6);
      tracks.forEach((track) => {
        expect(track).toMatch(/^assets\/sounds\/bgm\/.+\.ogg$/);
        expect(isUsable(track)).toBe(true);
      });
    },
  );
});
