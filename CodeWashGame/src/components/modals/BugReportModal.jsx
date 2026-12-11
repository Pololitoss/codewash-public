import React, { useState } from 'react';
import { X } from 'lucide-react';

const STATUS_TEXT = {
  sending: 'Sending...',
  sent: 'Thanks! Your report has been sent.',
  error: 'Sending failed. Check your connection and try again.',
};

// onSend(message) renvoie une promesse { ok }. Sans onSend, l'envoi est désactivé.
const BugReportModal = ({ isOpen, onClose, onSend }) => {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');

  const handleClose = () => {
    setMessage('');
    setStatus('idle');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    const result = await onSend(message);
    setStatus(result.ok ? 'sent' : 'error');
  };

  if (!isOpen) return null;

  const canSend =
    Boolean(onSend) && message.trim() !== '' && status !== 'sending';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      ></div>
      <div className="relative bg-stone-900 border-4 border-stone-600 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <button
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>
        <div className="flex flex-col items-center text-center">
          <h2 className="text-3xl font-bold text-slate-300 uppercase tracking-wider mb-4">
            Discovered a bug?
          </h2>
          {status === 'sent' ? (
            <p className="text-green-400 text-xl">{STATUS_TEXT.sent}</p>
          ) : (
            <form onSubmit={handleSubmit} className="w-full">
              <textarea
                aria-label="Bug description"
                placeholder="What happened?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="w-full mb-4 p-3 rounded-lg bg-black/30 text-white border-2 border-stone-600"
              />
              {!onSend && (
                <p className="text-stone-400 mb-4">
                  Bug reporting is not available.
                </p>
              )}
              {STATUS_TEXT[status] && (
                <p className="text-stone-300 mb-4">{STATUS_TEXT[status]}</p>
              )}
              <button
                type="submit"
                disabled={!canSend}
                className="w-full py-3 px-6 rounded-lg font-bold uppercase tracking-wider border-2 bg-red-600 text-white border-red-400 disabled:bg-stone-800 disabled:text-stone-500 disabled:border-stone-600"
              >
                Send report
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default BugReportModal;
