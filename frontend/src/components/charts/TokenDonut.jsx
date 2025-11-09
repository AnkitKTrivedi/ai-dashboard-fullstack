import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { graphql } from '../../lib/api';
import { METRICS_TOKENS_BY_DAY } from '../../lib/queries';

const COLORS = ['#FFF', '#F97316', '#10B981', '#06B6D4', '#F59E0B', '#8B5CF6', '#F43F5E'];

export default function TokenDonut({ days = 7 }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await graphql(METRICS_TOKENS_BY_DAY, { days });
        const series = res.metricsTokensByDay.slice(-days).map((p, i) => ({ name: p.date.slice(5), value: p.value }));
        if (mounted) setData(series);
      } catch (err) {
        console.error('Failed to load token data', err);
      }
    }
    load();
    return () => { mounted = false; };
  }, [days]);

  return (
    <div style={{ width: '100%', height: 240 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} label>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
