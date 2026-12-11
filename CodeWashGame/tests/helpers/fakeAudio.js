import { vi } from 'vitest';

// Faux Audio qui garde la liste des sons créés, pour vérifier quel fichier le jeu essaie de lire.
export const createdAudios = [];

class RecordingAudio {
  constructor(src) {
    this.src = src;
    this.volume = 1;
    this.currentTime = 0;
    createdAudios.push(this);
  }
  play() {
    return Promise.resolve();
  }
  pause() {}
  addEventListener() {}
  removeEventListener() {}
}

// Même chose, mais la lecture échoue toujours, comme quand le fichier n'existe pas.
class FailingAudio extends RecordingAudio {
  play() {
    return Promise.reject(new Error('Cannot play media'));
  }
}

export const stubAudio = ({ failing = false } = {}) => {
  createdAudios.length = 0;
  vi.stubGlobal('Audio', failing ? FailingAudio : RecordingAudio);
};
