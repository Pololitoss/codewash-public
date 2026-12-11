import { vi } from 'vitest';
import { render } from '@testing-library/react';
import App from '../../src/App.jsx';

// jsdom ne sait pas jouer de son : on remplace Audio par un faux qui ne fait rien.
class FakeAudio {
  constructor(src) {
    this.src = src;
    this.volume = 1;
    this.currentTime = 0;
  }
  play() {
    return Promise.resolve();
  }
  pause() {}
  addEventListener() {}
  removeEventListener() {}
}

// Écrit une sauvegarde de départ dans le localStorage.
// Les objets sont convertis en JSON, comme le fait le jeu.
export const seedStorage = (entries) => {
  Object.entries(entries).forEach(([key, value]) => {
    localStorage.setItem(
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    );
  });
};

// Relit une clé du localStorage et la convertit depuis le JSON.
export const readStorage = (key) => {
  const raw = localStorage.getItem(key);
  return raw === null ? null : JSON.parse(raw);
};

// Affiche le jeu entier, avec un faux Audio.
export const renderApp = () => {
  vi.stubGlobal('Audio', FakeAudio);
  return render(<App />);
};
