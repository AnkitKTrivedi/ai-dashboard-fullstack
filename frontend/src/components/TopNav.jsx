import React from 'react';

export default function TopNav(){
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  return (
    <header className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Business Analytics</h1>
        <div className="text-sm text-white/80">Overview & AI insights</div>
      </div>
      <div className="flex items-center gap-4">
        <button className="px-4 py-2 bg-white/20 text-white rounded">Export</button>
        <div className="text-white/90">{user ? user.name : 'Guest'}</div>
      </div>
    </header>
  );
}
