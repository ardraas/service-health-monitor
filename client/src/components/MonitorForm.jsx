import { useState } from 'react';
import { createMonitor, getErrorMessage } from '../api';

export default function MonitorForm({ onCreated }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [intervalMinutes, setIntervalMinutes] = useState(5);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await createMonitor({ name, url, intervalMinutes: Number(intervalMinutes) });
      setName('');
      setUrl('');
      setIntervalMinutes(5);
      onCreated();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <input placeholder="Name (e.g. My Website)" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="https://example.com" value={url} onChange={(e) => setUrl(e.target.value)} />
      <input
        type="number"
        min="1"
        max="60"
        title="Check interval in minutes"
        value={intervalMinutes}
        onChange={(e) => setIntervalMinutes(e.target.value)}
      />
      <button disabled={loading}>{loading ? 'Adding...' : 'Add monitor'}</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}