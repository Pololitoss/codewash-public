import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BugReportModal from '../../../src/components/modals/BugReportModal.jsx';

const typeMessage = (text) =>
  fireEvent.change(screen.getByRole('textbox', { name: 'Bug description' }), {
    target: { value: text },
  });

const sendButton = () => screen.getByRole('button', { name: 'Send report' });

describe('BugReportModal', () => {
  it('n’affiche rien quand elle est fermée', () => {
    const { container } = render(
      <BugReportModal isOpen={false} onClose={vi.fn()} onSend={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('bloque l’envoi tant que le message est vide', () => {
    render(<BugReportModal isOpen onClose={vi.fn()} onSend={vi.fn()} />);
    expect(sendButton()).toBeDisabled();
    typeMessage('   ');
    expect(sendButton()).toBeDisabled();
    typeMessage('le jeu plante');
    expect(sendButton()).toBeEnabled();
  });

  it('envoie le message et remercie le joueur', async () => {
    const onSend = vi.fn().mockResolvedValue({ ok: true });
    render(<BugReportModal isOpen onClose={vi.fn()} onSend={onSend} />);

    typeMessage('le jeu plante');
    fireEvent.click(sendButton());

    expect(screen.getByText('Sending...')).toBeInTheDocument();
    expect(sendButton()).toBeDisabled();
    expect(
      await screen.findByText('Thanks! Your report has been sent.'),
    ).toBeInTheDocument();
    expect(onSend).toHaveBeenCalledWith('le jeu plante');
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('prévient le joueur quand l’envoi échoue et garde son message', async () => {
    const onSend = vi.fn().mockResolvedValue({ ok: false, error: 'network' });
    render(<BugReportModal isOpen onClose={vi.fn()} onSend={onSend} />);

    typeMessage('le jeu plante');
    fireEvent.click(sendButton());

    expect(
      await screen.findByText(
        'Sending failed. Check your connection and try again.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('le jeu plante');
    expect(sendButton()).toBeEnabled();
  });

  it('désactive l’envoi quand le signalement n’est pas branché', () => {
    render(<BugReportModal isOpen onClose={vi.fn()} />);
    typeMessage('le jeu plante');
    expect(
      screen.getByText('Bug reporting is not available.'),
    ).toBeInTheDocument();
    expect(sendButton()).toBeDisabled();
  });

  it('se ferme et oublie le message, par la croix ou par le fond', () => {
    const onClose = vi.fn();
    const { rerender, container } = render(
      <BugReportModal isOpen onClose={onClose} onSend={vi.fn()} />,
    );

    typeMessage('brouillon');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<BugReportModal isOpen onClose={onClose} onSend={vi.fn()} />);
    expect(screen.getByRole('textbox')).toHaveValue('');

    fireEvent.click(container.querySelector('.backdrop-blur-sm'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
