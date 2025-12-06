
import React, { useEffect, useState, useRef } from 'react';
import { getAnalytics } from '../services/dataService';
import { AnalyticsData } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const Analytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setData(getAnalytics());
  }, []);

  // Draw Heatmap on Canvas
  useEffect(() => {
    if (data && canvasRef.current && data.coordinates.length > 0) {
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      const width = canvasRef.current.width;
      const height = canvasRef.current.height;
      
      ctx.clearRect(0, 0, width, height);

      // Simple normalization to fit points on canvas
      const lats = data.coordinates.map(c => c.lat);
      const lngs = data.coordinates.map(c => c.lng);
      const minLat = Math.min(...lats) - 0.01;
      const maxLat = Math.max(...lats) + 0.01;
      const minLng = Math.min(...lngs) - 0.01;
      const maxLng = Math.max(...lngs) + 0.01;

      data.coordinates.forEach(coord => {
        const x = ((coord.lng - minLng) / (maxLng - minLng)) * width;
        const y = height - ((coord.lat - minLat) / (maxLat - minLat)) * height;
        
        // Draw glow
        const gradient = ctx.createRadialGradient(x, y, 2, x, y, 20);
        gradient.addColorStop(0, 'rgba(255, 0, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, 2 * Math.PI);
        ctx.fill();
      });
    }
  }, [data]);

  if (!data) return <div>Loading...</div>;

  const zoneChartData = Object.entries(data.byZone).map(([name, value]) => ({ name: name.replace('_', ' '), value }));
  const statusChartData = Object.entries(data.byStatus).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-8 animate-fade-in-up">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Analytics Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total', value: data.total, color: 'text-slate-900 dark:text-white' },
          { label: 'Open', value: data.open, color: 'text-yellow-600' },
          { label: 'Resolved', value: data.resolved, color: 'text-green-600' },
          { label: 'Avg Time (h)', value: data.avgResolutionTimeHours.toFixed(1), color: 'text-blue-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 h-80">
          <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-white">Issues by Zone</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={zoneChartData}>
              <XAxis dataKey="name" stroke="#888888" fontSize={10} />
              <YAxis stroke="#888888" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }} />
              <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 h-80 flex flex-col items-center">
          <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-white self-start">Spatial Density (Abstract Heatmap)</h3>
          {data.coordinates.length > 0 ? (
            <canvas ref={canvasRef} width={300} height={200} className="border border-slate-100 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-900 w-full h-full object-contain" />
          ) : (
             <div className="flex items-center justify-center h-full text-slate-400">No geo-data available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
