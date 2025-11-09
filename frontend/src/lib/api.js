import { request } from 'graphql-request';
const GRAPHQL_URL = import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:4000/graphql';
export function authHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
export async function graphql(query, variables = {}) {
  return request(GRAPHQL_URL, query, variables, authHeaders());
}
