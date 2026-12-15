import { useEffect, useState } from 'react';
import { getHistory } from '../api';
import ResponseChart from './ResponseChart';
import CheckLog from './CheckLog';

export default function MonitorCard({ monitor, onCheck, onDelete }) {
  const [history, setHistory] = useState({ checks: [], uptimePercent: null });

  useEffect(() => {
    getHistory(monitor._id).then(setHistory).catch(() => {});
  }, [monitor._id, monitor.lastCheckedAt]);

  return (
    <div className="card">
      <div className="card-top">
        <div>
          <h3>{monitor.name}</h3>
          <a href={monitor.url} target="_blank" rel="noreferrer">{monitor.url}</a>
        </div>
        <span className={`badge ${monitor.status}`}>{monitor.status.toUpperCase()}</span>
      </div>

      <p className="meta">
        Every {monitor.intervalMinutes} min · Uptime:{' '}
        {history.uptimePercent === null ? 'n/a' : `${history.uptimePercent}%`} · Last checked:{' '}
        {monitor.lastCheckedAt ? new Date(monitor.lastCheckedAt).toLocaleTimeString() : 'never'}
      </p>

      <div className="checks">
        {history.checks.slice(0, 5).map((c) => (
          <span key={c._id} className={`dot ${c.status}`} title={`${c.status} · ${c.responseTimeMs}ms`} />
        ))}
        {history.checks[0] && (
          <small>
            {history.checks[0].status === 'up'
              ? `Latest: ${history.checks[0].responseTimeMs} ms`
              : `Failed: ${history.checks[0].error || 'no response'}`}
          </small>
        )}
      </div>

      <ResponseChart checks={history.checks} />
      <CheckLog checks={history.checks} />

      <div className="actions">
        <button onClick={() => onCheck(monitor._id)}>Check now</button>
        <button className="danger" onClick={() => onDelete(monitor._id)}>Delete</button>
      </div>
    </div>
  );
}