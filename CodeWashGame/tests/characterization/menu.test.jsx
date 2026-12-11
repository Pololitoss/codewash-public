// Tests de caractérisation du menu (zone A).
// Ils figent le comportement actuel, bugs compris. Voir docs/DEBT.md, section 2.1.
// On affiche chaque fenêtre seule, sans lancer le jeu entier.

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import BugReportModal from '../../src/components/modals/BugReportModal.jsx';
import ParentalVerificationModal from '../../src/components/ui/ParentalVerificationModal.jsx';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../src');

// Contenu de tous les fichiers .js et .jsx de src/, pour chercher qui importe quoi.
const allSourceFiles = () =>
  readdirSync(srcDir, { recursive: true })
    .filter((file) => /\.jsx?$/.test(file))
    .map((file) => ({
      file,
      content: readFileSync(resolve(srcDir, file), 'utf8'),
    }));

describe('Fichiers inutilisés', () => {
  it('A-17 : aucun fichier n’importe l’ancien menu ni l’ancienne liste d’assets', () => {
    const importers = allSourceFiles().filter(({ content }) =>
      /from\s+['"][^'"]*(MenuDrawer_old|\/assets)(\.jsx?)?['"]/.test(content),
    );

    // Comportement actuel, dette A-17 : les deux fichiers existent mais ne servent à rien.
    expect(importers).toEqual([]);
    expect(allSourceFiles().map(({ file }) => file)).toEqual(
      expect.arrayContaining([
        'components/drawers/MenuDrawer_old.jsx',
        'constants/assets.js',
      ]),
    );
  });
});

describe('Signaler un bug', () => {
  it('A-18 corrigé : la fenêtre permet d’écrire et d’envoyer un signalement', () => {
    const onClose = vi.fn();
    render(<BugReportModal isOpen onClose={onClose} onSend={vi.fn()} />);

    // Avant la feature signalement : un titre, une phrase, et rien d'autre.
    // Les cas détaillés sont dans tests/component/modals/BugReportModal.test.jsx.
    expect(screen.getByText('Discovered a bug?')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Send report' }),
    ).toBeInTheDocument();
  });
});

describe('Vérification parent', () => {
  const typeAndSubmit = (text) => {
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: text } });
    fireEvent.submit(input.closest('form'));
  };

  it('A-19 : la réponse écrite dans le code ouvre le contrôle parent', () => {
    const onVerified = vi.fn();
    render(
      <ParentalVerificationModal
        isOpen
        onClose={() => {}}
        onVerified={onVerified}
      />,
    );

    // Comportement actuel, dette A-19 : la réponse est 'FLOPPY DISK', en dur dans le composant.
    typeAndSubmit('floppy disk');

    expect(onVerified).toHaveBeenCalledTimes(1);
  });

  it('A-19 : une autre réponse est refusée', () => {
    const onVerified = vi.fn();
    render(
      <ParentalVerificationModal
        isOpen
        onClose={() => {}}
        onVerified={onVerified}
      />,
    );

    typeAndSubmit('CDROM');

    expect(onVerified).not.toHaveBeenCalled();
  });
});
