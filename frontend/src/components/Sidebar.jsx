import React from 'react';
import { NavLink } from 'react-router-dom';
const links = [{ to: '/', label: 'Dashboard' },{ to: '/chat', label: 'AI Chat' },{ to: '/settings', label: 'Settings' }];

export default function Sidebar(){
  return (
    <aside className="fixed left-0 top-0 h-full w-64 p-6" style={{background:'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))', borderRight:'1px solid rgba(255,255,255,0.06)'}}>
      <h2 className="text-2xl font-bold text-white mb-6">AI Dashboard</h2>
      <nav className="flex flex-col gap-3">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} className={({isActive})=>`px-3 py-2 rounded ${isActive ? 'bg-white/20 text-white font-semibold' : 'text-white/80'}`}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-8 text-sm text-white/70">Powered by OpenAI • MongoDB</div>
    </aside>
  );
}
