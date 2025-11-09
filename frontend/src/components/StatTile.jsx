import React from 'react';
const COLOR_MAP = { violet: 'from-indigo-500 to-violet-500', pink: 'from-pink-500 to-rose-500', emerald: 'from-emerald-400 to-green-500' };
export default function StatTile({ title, value, color='violet' }) {
  return (
    <div className={`p-4 rounded-lg shadow-lg`} style={{background:`linear-gradient(135deg, var(--bg-gradient-from), var(--bg-gradient-to))`, color:'white'}}>
      <div className="text-sm opacity-90">{title}</div>
      <div className="text-2xl font-bold mt-2">{value}</div>
    </div>
  );
}
