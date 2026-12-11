import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { createBugReporter } from './utils/bugReport.js';
import './index.css';

// Créé une seule fois au lancement : capte la console dès le début.
const bugReporter = createBugReporter({
  accessKey: import.meta.env.VITE_WEB3FORMS_KEY,
  fetchFn: (...args) => window.fetch(...args),
  now: () => new Date(),
  userAgent: navigator.userAgent,
  target: console,
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App bugReporter={bugReporter} />
  </React.StrictMode>,
);
