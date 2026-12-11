import { describe, it, expect, vi } from 'vitest';
import {
  WEB3FORMS_URL,
  MAX_LOGS,
  createLogBuffer,
  captureConsole,
  buildReport,
  sendReport,
  createBugReporter,
} from '../../src/utils/bugReport.js';

// Fausse console : enregistre les appels au lieu d'afficher.
const fakeConsole = () => ({ warn: vi.fn(), error: vi.fn() });

// Faux fetch qui répond avec le JSON donné.
const fetchReturning = (data, status = 200) =>
  vi.fn().mockResolvedValue({ status, json: () => Promise.resolve(data) });

describe('createLogBuffer', () => {
  it('garde les messages dans l’ordre, avec leur niveau', () => {
    const buffer = createLogBuffer();
    buffer.add('warn', ['a', 1]);
    buffer.add('error', [{ x: 2 }]);
    expect(buffer.list()).toEqual(['[warn] a 1', '[error] {"x":2}']);
  });

  it('écrit la pile d’une erreur, ou son message s’il n’y a pas de pile', () => {
    const buffer = createLogBuffer();
    const withStack = new Error('boom');
    const withoutStack = new Error('plouf');
    withoutStack.stack = '';
    buffer.add('error', [withStack, withoutStack]);
    expect(buffer.list()[0]).toBe(`[error] ${withStack.stack} plouf`);
  });

  it('se rabat sur String() quand l’objet ne passe pas en JSON', () => {
    const buffer = createLogBuffer();
    const loop = {};
    loop.self = loop;
    buffer.add('error', [loop]);
    expect(buffer.list()).toEqual(['[error] [object Object]']);
  });

  it('jette les plus anciens au-delà de la limite', () => {
    const buffer = createLogBuffer(2);
    ['1', '2', '3'].forEach((m) => buffer.add('warn', [m]));
    expect(buffer.list()).toEqual(['[warn] 2', '[warn] 3']);
  });

  it('a une limite de 50 par défaut', () => {
    const buffer = createLogBuffer();
    for (let i = 0; i < MAX_LOGS + 5; i++) buffer.add('warn', [String(i)]);
    expect(buffer.list()).toHaveLength(MAX_LOGS);
  });

  it('renvoie une copie : la modifier ne touche pas le buffer', () => {
    const buffer = createLogBuffer();
    buffer.add('warn', ['a']);
    buffer.list().push('intrus');
    expect(buffer.list()).toEqual(['[warn] a']);
  });
});

describe('captureConsole', () => {
  it('recopie warn et error dans le buffer et affiche toujours', () => {
    const target = fakeConsole();
    const { warn, error } = target;
    const buffer = createLogBuffer();
    captureConsole(buffer, target);

    target.warn('attention');
    target.error('erreur', 42);

    expect(buffer.list()).toEqual(['[warn] attention', '[error] erreur 42']);
    expect(warn).toHaveBeenCalledWith('attention');
    expect(error).toHaveBeenCalledWith('erreur', 42);
  });

  it('remet la console d’origine quand on appelle la fonction renvoyée', () => {
    const target = fakeConsole();
    const { warn, error } = target;
    const stop = captureConsole(createLogBuffer(), target);
    stop();
    expect(target.warn).toBe(warn);
    expect(target.error).toBe(error);
  });
});

describe('buildReport', () => {
  const date = new Date('2026-11-30T10:00:00Z');

  it('construit le contenu du mail', () => {
    expect(
      buildReport({
        message: '  le jeu plante  ',
        logs: ['[error] a', '[warn] b'],
        date,
        userAgent: 'test-agent',
      }),
    ).toEqual({
      subject: '[CodeWash] Signalement de bug',
      message: 'le jeu plante',
      date: '2026-11-30T10:00:00.000Z',
      userAgent: 'test-agent',
      logs: '[error] a\n[warn] b',
    });
  });

  it('l’indique quand il n’y a aucun log', () => {
    const report = buildReport({ message: 'x', logs: [], date, userAgent: '' });
    expect(report.logs).toBe('(aucun log)');
  });
});

describe('sendReport', () => {
  const report = { subject: 's', message: 'm' };

  it('n’envoie rien sans clé', async () => {
    const fetchFn = vi.fn();
    expect(await sendReport(report, { accessKey: '', fetchFn })).toEqual({
      ok: false,
      error: 'missing-key',
    });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('envoie le rapport et la clé en JSON à Web3Forms', async () => {
    const fetchFn = fetchReturning({ success: true });
    const result = await sendReport(report, { accessKey: 'k', fetchFn });

    expect(result).toEqual({ ok: true });
    const [url, options] = fetchFn.mock.calls[0];
    expect(url).toBe(WEB3FORMS_URL);
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({
      access_key: 'k',
      subject: 's',
      message: 'm',
    });
  });

  it('renvoie la raison donnée par Web3Forms en cas de refus', async () => {
    const fetchFn = fetchReturning({ success: false, message: 'Invalid key' });
    expect(await sendReport(report, { accessKey: 'k', fetchFn })).toEqual({
      ok: false,
      error: 'Invalid key',
    });
  });

  it('renvoie le code HTTP quand le refus n’a pas de raison', async () => {
    const fetchFn = fetchReturning({ success: false }, 400);
    expect(await sendReport(report, { accessKey: 'k', fetchFn })).toEqual({
      ok: false,
      error: 'http-400',
    });
  });

  it('renvoie le code HTTP quand la réponse n’est pas du JSON (Cloudflare)', async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      status: 403,
      json: () => Promise.reject(new SyntaxError('Unexpected token <')),
    });
    expect(await sendReport(report, { accessKey: 'k', fetchFn })).toEqual({
      ok: false,
      error: 'http-403',
    });
  });

  it('renvoie "network" quand la requête échoue', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('offline'));
    expect(await sendReport(report, { accessKey: 'k', fetchFn })).toEqual({
      ok: false,
      error: 'network',
    });
  });
});

describe('createBugReporter', () => {
  it('envoie le message avec les logs captés depuis le lancement', async () => {
    const target = fakeConsole();
    const fetchFn = fetchReturning({ success: true });
    const reporter = createBugReporter({
      accessKey: 'k',
      fetchFn,
      now: () => new Date('2026-11-30T10:00:00Z'),
      userAgent: 'test-agent',
      target,
    });

    target.error('crash');
    const result = await reporter.send('ça bug');

    expect(result).toEqual({ ok: true });
    const body = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(body.message).toBe('ça bug');
    expect(body.logs).toBe('[error] crash');
    expect(body.date).toBe('2026-11-30T10:00:00.000Z');
    expect(body.userAgent).toBe('test-agent');
  });

  it('stop() rend la console d’origine', () => {
    const target = fakeConsole();
    const { error } = target;
    const reporter = createBugReporter({
      accessKey: 'k',
      fetchFn: vi.fn(),
      now: () => new Date(),
      userAgent: '',
      target,
    });
    reporter.stop();
    expect(target.error).toBe(error);
  });
});
