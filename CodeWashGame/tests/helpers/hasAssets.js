// Les images et les sons ne sont pas publiés (droits d'auteur) : les tests qui
// vérifient leur présence sont sautés quand public/assets/ n'existe pas.
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const hasAssets = existsSync(
  resolve(dirname(fileURLToPath(import.meta.url)), '../../public/assets'),
);
