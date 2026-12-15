import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function ResponseChart({ checks }) {
  // API returns newest first, so reverse for left-to-right time order
  const data = [...checks]
    .reverse()
    .filter((c) => c.status === 'up')
    .map((c) => ({
      time: new Date(c.checkedAt || c.createdAt).toLocaleTimeString(),
      ms: c.responseTimeMs,
    }));

  if (data.length < 2) return <small>Not enough data for a chart yet.</small>;

  return (
    <div style={{ width: '100%', height: 120 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="time" hide />
          <YAxis width={40} unit="ms" fontSize={11} />
          <Tooltip />
          <Line type="monotone" dataKey="ms" stroke="#2563eb" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}