export default function CheckLog({ checks }) {
  if (checks.length === 0) return null;

  return (
    <details className="log">
      <summary>Recent checks</summary>
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Status</th>
            <th>Response</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {checks.slice(0, 10).map((c) => (
            <tr key={c._id}>
              <td>{new Date(c.createdAt).toLocaleString()}</td>
              <td>
                <span className={`badge ${c.status}`}>{c.status.toUpperCase()}</span>
              </td>
              <td>{c.status === 'up' ? `${c.responseTimeMs} ms` : '-'}</td>
              <td>{c.status === 'up' ? `HTTP ${c.statusCode}` : c.error || 'No response'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}