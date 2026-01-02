import React, { useState, useEffect, useCallback } from 'react';
import WaterQualityChart from '../components/WaterQualityChart';
import { WaterQualityData } from '../types';
import { RefreshCw } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<WaterQualityData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Generate mock data
  const generateMockData = (): WaterQualityData[] => {
    const now = new Date();
    const data: WaterQualityData[] = [];
    
    for (let i = 23; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000).toISOString();
      data.push({
        timestamp,
        ph: 7.0 + Math.random() * 1.5 - 0.75, // 6.25 - 7.75
        salinity: 35 + Math.random() * 10 - 5, // 30 - 40 ppt
        temperature: 22 + Math.random() * 6, // 22 - 28°C
        dissolvedOxygen: 8 + Math.random() * 2 - 1, // 7 - 9 mg/L
        turbidity: 1 + Math.random() * 3, // 1 - 4 NTU
        conductivity: 50000 + Math.random() * 10000 - 5000, // 45000 - 55000 µS/cm
      });
    }
    
    return data;
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setData(generateMockData());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    
    // Set up auto-refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const parameters = [
    {
      key: 'ph' as const,
      title: 'pH Level',
      unit: 'pH',
      color: '#3b82f6',
      optimalRange: [6.5, 8.5] as [number, number]
    },
    {
      key: 'salinity' as const,
      title: 'Salinity',
      unit: 'ppt',
      color: '#10b981',
      optimalRange: [30, 40] as [number, number]
    },
    {
      key: 'temperature' as const,
      title: 'Temperature',
      unit: '°C',
      color: '#f59e0b',
      optimalRange: [20, 25] as [number, number]
    },
    {
      key: 'dissolvedOxygen' as const,
      title: 'Dissolved Oxygen',
      unit: 'mg/L',
      color: '#06b6d4',
      optimalRange: [6, 10] as [number, number]
    },
    {
      key: 'turbidity' as const,
      title: 'Turbidity',
      unit: 'NTU',
      color: '#8b5cf6',
      optimalRange: [0, 2] as [number, number]
    },
    {
      key: 'conductivity' as const,
      title: 'Conductivity',
      unit: 'µS/cm',
      color: '#ef4444',
      optimalRange: [45000, 55000] as [number, number]
    }
  ];

  if (isLoading && data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Loading water quality data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Water Quality Dashboard</h2>
          <p className="text-gray-600 mt-1">Real-time monitoring of water quality parameters</p>
        </div>
        <button
          onClick={fetchData}
          disabled={isLoading}
          className="btn-primary"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="dashboard-grid">
        {parameters.map((param) => (
          <WaterQualityChart
            key={param.key}
            data={data}
            parameter={param.key}
            title={param.title}
            unit={param.unit}
            color={param.color}
            optimalRange={param.optimalRange}
          />
        ))}
      </div>

      <div className="dashboard-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
        <div className="status-grid">
          <div className="status-item">
            <div className="status-dot online"></div>
            <p className="text-sm text-gray-600">pH Sensors</p>
            <p className="font-semibold text-green-600">Online</p>
          </div>
          <div className="status-item">
            <div className="status-dot online"></div>
            <p className="text-sm text-gray-600">Temperature</p>
            <p className="font-semibold text-green-600">Online</p>
          </div>
          <div className="status-item">
            <div className="status-dot warning"></div>
            <p className="text-sm text-gray-600">Turbidity</p>
            <p className="font-semibold text-yellow-600">Warning</p>
          </div>
          <div className="status-item">
            <div className="status-dot online"></div>
            <p className="text-sm text-gray-600">Conductivity</p>
            <p className="font-semibold text-green-600">Online</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;