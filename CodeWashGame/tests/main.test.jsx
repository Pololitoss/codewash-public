import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from '@testing-library/react';

// On remplace App par un faux qui garde ses props : on vérifie seulement
// que main.jsx crée le rapporteur et le donne au jeu.
const received = vi.hoisted(() => ({ props: null }));
vi.mock('../src/App.jsx', () => ({
  default: (props) => {
    received.props = props;
    return null;
  },
}));

describe('main.jsx', () => {
  afterEach(() => {
    received.props?.bugReporter.stop();
    document.body.innerHTML = '';
  });

  it('donne au jeu un rapporteur de bug branché sur fetch', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ success: true }),
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('VITE_WEB3FORMS_KEY', 'test-key');

    await act(async () => {
      await import('../src/main.jsx');
    });

    const result = await received.props.bugReporter.send('test');
    expect(result).toEqual({ ok: true });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.access_key).toBe('test-key');
    expect(body.userAgent).toBe(navigator.userAgent);

    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});
