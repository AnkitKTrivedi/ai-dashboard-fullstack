import React, { useState } from 'react';
import { graphql } from '../lib/api';
import { gql } from 'graphql-request';
const LOGIN_MUTATION = gql`mutation Login($input: LoginInput!) { login(input: $input) { token user { id email name } } }`;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      const res = await graphql(LOGIN_MUTATION, { input: { email, password } });
      const payload = res.login;
      localStorage.setItem('token', payload.token);
      localStorage.setItem('user', JSON.stringify(payload.user));
      window.location.href = '/';
    } catch (err) {
      alert('Login failed: ' + String(err));
    }
  }
  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="p-2 border rounded" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="p-2 border rounded" placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="px-4 py-2 bg-indigo-600 text-white rounded">Login</button>
      </form>
    </div>
  );
}
