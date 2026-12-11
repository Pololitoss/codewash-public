// Signalement de bug : garde les derniers messages d'erreur de la console,
// construit un rapport et l'envoie par mail via le service Web3Forms.
// fetch, la clé, l'heure et la console sont passés en paramètre :
// les tests n'ont besoin ni du réseau ni du vrai navigateur.

export const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
export const MAX_LOGS = 50;

const formatArg = (arg) => {
  if (arg instanceof Error) return arg.stack || arg.message;
  if (typeof arg === 'string') return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
};

// Liste des derniers messages, limitée à `max` (les plus anciens sont jetés).
export const createLogBuffer = (max = MAX_LOGS) => {
  const entries = [];
  return {
    add(level, args) {
      entries.push(`[${level}] ${args.map(formatArg).join(' ')}`);
      if (entries.length > max) entries.shift();
    },
    list: () => [...entries],
  };
};

// Recopie console.warn et console.error dans le buffer, sans rien changer à
// l'affichage. Renvoie une fonction qui remet la console d'origine.
export const captureConsole = (buffer, target) => {
  const original = { warn: target.warn, error: target.error };
  ['warn', 'error'].forEach((level) => {
    target[level] = (...args) => {
      buffer.add(level, args);
      original[level].apply(target, args);
    };
  });
  return () => {
    target.warn = original.warn;
    target.error = original.error;
  };
};

// Contenu du mail. Les noms des champs deviennent les lignes du mail.
export const buildReport = ({ message, logs, date, userAgent }) => ({
  subject: '[CodeWash] Signalement de bug',
  message: message.trim(),
  date: date.toISOString(),
  userAgent,
  logs: logs.length > 0 ? logs.join('\n') : '(aucun log)',
});

// Envoie le rapport. Ne lève jamais d'erreur : renvoie { ok } et la raison
// de l'échec, pour que la fenêtre affiche un message au joueur.
export const sendReport = async (report, { accessKey, fetchFn }) => {
  if (!accessKey) return { ok: false, error: 'missing-key' };
  try {
    const response = await fetchFn(WEB3FORMS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ access_key: accessKey, ...report }),
    });
    // Un refus peut arriver en HTML (page anti-robots de Cloudflare) : on garde
    // alors le code HTTP comme raison, au lieu de le prendre pour une panne réseau.
    const data = await response.json().catch(() => ({}));
    if (data.success) return { ok: true };
    return { ok: false, error: data.message || `http-${response.status}` };
  } catch {
    return { ok: false, error: 'network' };
  }
};

// Assemble le tout au lancement du jeu (appelé une seule fois dans main.jsx).
export const createBugReporter = ({
  accessKey,
  fetchFn,
  now,
  userAgent,
  target,
}) => {
  const buffer = createLogBuffer();
  const stop = captureConsole(buffer, target);
  const send = (message) =>
    sendReport(
      buildReport({ message, logs: buffer.list(), date: now(), userAgent }),
      { accessKey, fetchFn },
    );
  return { send, stop };
};
