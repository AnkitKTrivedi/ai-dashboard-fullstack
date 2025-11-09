import React, { useState } from 'react';
import { graphql } from '../lib/api';
import { gql } from 'graphql-request';
const ADD = gql`mutation AddMetric($input: MetricInput!) { addMetric(input: $input) { id metricName value unit timestamp } }`;

export default function AddMetricModal({ open, onClose }) {
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('');

  async function submit(e) {
    e?.preventDefault();
    try {
      await graphql(ADD, { input: { metricName: name, value: parseFloat(value), unit } });
      setName(''); setValue(''); setUnit('');
      onClose();
      window.location.reload(); // simple refresh to update charts
    } catch (err) {
      alert('Failed: ' + String(err));
    }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-96">
        <h3 className="text-lg font-semibold mb-3">Add Metric</h3>
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full border p-2 rounded" placeholder="Metric name (e.g. Revenue)" value={name} onChange={e=>setName(e.target.value)} />
          <input className="w-full border p-2 rounded" placeholder="Value" value={value} onChange={e=>setValue(e.target.value)} />
          <input className="w-full border p-2 rounded" placeholder="Unit (USD, users)" value={unit} onChange={e=>setUnit(e.target.value)} />
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={onClose} className="px-3 py-2 rounded border">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
