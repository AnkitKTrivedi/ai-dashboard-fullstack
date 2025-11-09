import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { graphql } from '../../lib/api';
import { METRICS_REQUESTS_BY_DAY } from '../../lib/queries';

export default function UsageLineChart({ days = 30 }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await graphql(METRICS_REQUESTS_BY_DAY, { days });
        const series = res.metricsRequestsByDay.map(p => ({ date: p.date, requests: p.value }));
        if (mounted) setData(series);
      } catch (err) {
        console.error('Failed to load requests by day', err);
      }
    }
    load();
    return () => { mounted = false; };
  }, [days]);

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="requests" stroke="#FFFFFF" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
