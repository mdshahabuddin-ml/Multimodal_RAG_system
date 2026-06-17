/**
 * Evaluation page - View metrics and run evaluations
 */
import React, { useState } from 'react';
import { FaChartBar, FaDownload } from 'react-icons/fa';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

function Evaluation() {
  const [metrics, setMetrics] = useState({
    precision_at_1: 0.95,
    precision_at_5: 0.87,
    precision_at_10: 0.80,
    recall_at_5: 0.85,
    recall_at_10: 0.92,
    ndcg_at_5: 0.75,
    ndcg_at_10: 0.78,
    mrr: 0.80,
    map: 0.78
  });

  const [metricsHistory] = useState([
    { date: 'Day 1', precision_at_5: 0.82, ndcg_at_5: 0.70, mrr: 0.75 },
    { date: 'Day 2', precision_at_5: 0.84, ndcg_at_5: 0.72, mrr: 0.77 },
    { date: 'Day 3', precision_at_5: 0.86, ndcg_at_5: 0.74, mrr: 0.79 },
    { date: 'Day 4', precision_at_5: 0.87, ndcg_at_5: 0.75, mrr: 0.80 }
  ]);

  const [benchmarkResults] = useState([
    { config: 'Vector Only', precision_at_5: 0.75, ndcg_at_5: 0.68, time_ms: 50 },
    { config: 'Hybrid Search', precision_at_5: 0.80, ndcg_at_5: 0.72, time_ms: 60 },
    { config: 'With Re-ranker', precision_at_5: 0.87, ndcg_at_5: 0.75, time_ms: 150 }
  ]);

  const metricsCards = [
    { title: 'Precision@5', value: (metrics.precision_at_5 * 100).toFixed(1) + '%', target: '≥ 87%', status: 'success' },
    { title: 'NDCG@5', value: metrics.ndcg_at_5.toFixed(2), target: '≥ 0.75', status: 'success' },
    { title: 'MRR', value: metrics.mrr.toFixed(2), target: '≥ 0.80', status: 'success' },
    { title: 'MAP', value: metrics.map.toFixed(2), target: '≥ 0.78', status: 'success' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">System Evaluation</h1>
          <p className="text-gray-600">Monitor system performance with comprehensive evaluation metrics</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metricsCards.map((metric, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">{metric.title}</h3>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-blue-600">{metric.value}</span>
                <span className="text-xs text-gray-500">{metric.target}</span>
              </div>
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${Math.min(parseFloat(metric.value), 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Metrics Trends */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Performance Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={metricsHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="precision_at_5" stroke="#3b82f6" name="Precision@5" />
              <Line type="monotone" dataKey="ndcg_at_5" stroke="#10b981" name="NDCG@5" />
              <Line type="monotone" dataKey="mrr" stroke="#f59e0b" name="MRR" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Benchmark Comparison */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Configuration Benchmark</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={benchmarkResults}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="config" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="precision_at_5" fill="#3b82f6" name="Precision@5" />
              <Bar dataKey="ndcg_at_5" fill="#10b981" name="NDCG@5" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Evaluation Details Table */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Detailed Metrics</h2>
            <button className="inline-flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <FaDownload size={16} />
              <span>Export Report</span>
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Metric</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Value</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Target</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[
                  { name: 'Precision@1', value: (metrics.precision_at_1 * 100).toFixed(1) + '%', target: 'N/A', desc: 'Fraction of top-1 results that are relevant' },
                  { name: 'Precision@5', value: (metrics.precision_at_5 * 100).toFixed(1) + '%', target: '≥ 87%', desc: 'Fraction of top-5 results that are relevant' },
                  { name: 'Precision@10', value: (metrics.precision_at_10 * 100).toFixed(1) + '%', target: 'N/A', desc: 'Fraction of top-10 results that are relevant' },
                  { name: 'Recall@5', value: (metrics.recall_at_5 * 100).toFixed(1) + '%', target: 'N/A', desc: 'Fraction of relevant docs in top-5' },
                  { name: 'Recall@10', value: (metrics.recall_at_10 * 100).toFixed(1) + '%', target: 'N/A', desc: 'Fraction of relevant docs in top-10' },
                  { name: 'NDCG@5', value: metrics.ndcg_at_5.toFixed(3), target: '≥ 0.75', desc: 'Ranking quality with relevance grades' },
                  { name: 'NDCG@10', value: metrics.ndcg_at_10.toFixed(3), target: 'N/A', desc: 'Ranking quality for top-10' },
                  { name: 'MRR', value: metrics.mrr.toFixed(3), target: '≥ 0.80', desc: 'Position of first relevant result' },
                  { name: 'MAP', value: metrics.map.toFixed(3), target: '≥ 0.78', desc: 'Average precision across all queries' }
                ].map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{row.name}</td>
                    <td className="px-6 py-4 text-sm text-blue-600 font-semibold">{row.value}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.target}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                        ✓ Met
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Evaluation;
