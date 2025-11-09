import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { graphql } from '../../lib/api';
import { SESSIONS_BY_DAY } from '../../lib/queries';

export default function SessionsBarChart({ days = 14 }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await graphql(SESSIONS_BY_DAY, { days });
        const series = res.sessionsByDay.map(p => ({ date: p.date, sessions: p.sessions }));
        if (mounted) setData(series);
      } catch (err) {
        console.error('Failed to load sessions', err);
      }
    }
    load();
    return () => { mounted = false; };
  }, [days]);

  return (
    <div style={{ width: '100%', height: 240 }}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#fff"/>
          <YAxis stroke="#fff"/>
          <Tooltip />
          <Bar dataKey="sessions" fill="#FFFFFF" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
