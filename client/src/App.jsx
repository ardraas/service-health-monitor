import { useCallback, useEffect, useState } from 'react';
import { getMonitors, deleteMonitor, checkMonitor, getErrorMessage } from './api';
import MonitorForm from './components/MonitorForm';
import MonitorCard from './components/MonitorCard';

export default function App() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setMonitors(await getMonitors());
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000); // refresh every 30 seconds
    return () => clearInterval(timer);
  }, [load]);

  const handleCheck = async (id) => {
    try {
      await checkMonitor(id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this monitor?')) return;
    try {
      await deleteMonitor(id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container">
      <h1>Service Health Monitor</h1>
      <MonitorForm onCreated={load} />
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : monitors.length === 0 ? (
        <p>No monitors yet. Add one above.</p>
      ) : (
        <div className="grid">
          {monitors.map((m) => (
            <MonitorCard key={m._id} monitor={m} onCheck={handleCheck} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}