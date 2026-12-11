// Faux stockage en mémoire, qui remplace le localStorage dans les tests du module de sauvegarde.
// Les valeurs sont des chaînes, comme dans le vrai localStorage : un objet est converti en JSON.

export const fakeStorage = (initial = {}) => {
  const data = {};
  Object.entries(initial).forEach(([key, value]) => {
    data[key] = typeof value === 'string' ? value : JSON.stringify(value);
  });
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
};
