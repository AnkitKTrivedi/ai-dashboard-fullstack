import React, { useEffect, useState } from "react";
import { graphql } from "../lib/api";
import { METRICS_OVERVIEW } from "../lib/queries";
import StatTile from "../components/StatTile";
import UsageLineChart from "../components/charts/UsageLineChart";
import SessionsBarChart from "../components/charts/SessionsBarChart";
import TokenDonut from "../components/charts/TokenDonut";
import AddMetricModal from "../components/AddMetricModal";
import ChatPanel from "../components/ChatPanel";

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadOverview() {
      try {
        const res = await graphql(METRICS_OVERVIEW);
        if (mounted) setOverview(res.metricsOverview);
      } catch (err) {
        console.error("Failed to load metrics overview", err);
      }
    }
    loadOverview();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <div className="grid grid-cols-3 gap-6 mb-6">
        <StatTile
          title="Requests Today"
          value={overview ? overview.requestsToday : "—"}
          color="violet"
        />
        <StatTile
          title="Tokens Today"
          value={overview ? overview.tokensToday : "—"}
          color="pink"
        />
        <StatTile
          title="Total Requests"
          value={overview ? overview.totalRequests : "—"}
          color="emerald"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 card">
          <h3 className="text-lg font-semibold mb-4">Usage Over Time</h3>
          <UsageLineChart />
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            Token Distribution (7d)
          </h3>
          <TokenDonut />
        </div>
        <div className="col-span-3 card mt-6">
          <h3 className="text-lg font-semibold mb-4">Sessions by Day</h3>
          <SessionsBarChart />
        </div>
      </div>

      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-8 right-8 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg z-50"
      >
        + Add Metric
      </button>

      <AddMetricModal open={showAdd} onClose={() => setShowAdd(false)} />

      <ChatPanel />
    </div>
  );
}
