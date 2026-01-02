import React, { useState, useEffect, useCallback } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { ForecastData } from '../types';
import { TrendingUp, BarChart3 } from 'lucide-react';

const Forecast: React.FC = () => {
  const [selectedParameter, setSelectedParameter] = useState('ph');
  const [forecastData, setForecastData] = useState<ForecastData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [forecastDays, setForecastDays] = useState(7);

  const parameters = [
    { key: 'ph', label: 'pH Level', unit: 'pH', color: '#3b82f6' },
    { key: 'salinity', label: 'Salinity', unit: 'ppt', color: '#10b981' },
    { key: 'temperature', label: 'Temperature', unit: '°C', color: '#f59e0b' },
    { key: 'dissolvedOxygen', label: 'Dissolved Oxygen', unit: 'mg/L', color: '#06b6d4' },
    { key: 'turbidity', label: 'Turbidity', unit: 'NTU', color: '#8b5cf6' },
    { key: 'conductivity', label: 'Conductivity', unit: 'µS/cm', color: '#ef4444' }
  ];

  // Generate mock forecast data
  const generateForecastData = (parameter: string, days: number): ForecastData => {
    const predictions = [];
    const now = new Date();
    
    // Base values for each parameter
    const baseValues: { [key: string]: number } = {
      ph: 7.2,
      salinity: 35,
      temperature: 24,
      dissolvedOxygen: 8.5,
      turbidity: 2,
      conductivity: 50000
    };
    
    const baseValue = baseValues[parameter] || 1;
    
    for (let i = 0; i < days * 24; i++) { // Hourly predictions
      const timestamp = new Date(now.getTime() + i * 60 * 60 * 1000).toISOString();
      
      // Add some trend and seasonal variation
      const trend = Math.sin(i * 0.1) * 0.1; // Small oscillation
      const seasonal = Math.sin(i * 0.02) * 0.2; // Longer cycle
      const noise = (Math.random() - 0.5) * 0.1; // Random variation
      
      const value = baseValue * (1 + trend + seasonal + noise);
      const confidence = Math.max(0.6, 1 - (i / (days * 24)) * 0.4); // Decreasing confidence over time
      
      predictions.push({
        timestamp,
        value: Math.max(0, value),
        confidence
      });
    }
    
    return {
      parameter,
      predictions
    };
  };

  const fetchForecast = useCallback(async () => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const data = generateForecastData(selectedParameter, forecastDays);
    setForecastData(data);
    setIsLoading(false);
  }, [selectedParameter, forecastDays]);

  useEffect(() => {
    fetchForecast();
  }, [fetchForecast]);

  const currentParam = parameters.find(p => p.key === selectedParameter);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-gray-600">{`Time: ${new Date(label).toLocaleString()}`}</p>
          <p className="text-gray-900 font-semibold">
            {`Predicted ${currentParam?.label}: ${data.value.toFixed(2)} ${currentParam?.unit}`}
          </p>
          <p className="text-blue-600">
            {`Confidence: ${(data.confidence * 100).toFixed(0)}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Water Quality Forecasting</h2>
          <p className="text-gray-600 mt-1">Predictive analysis for water quality parameters</p>
        </div>
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
        </div>
      </div>

      {/* Controls */}
      <div className="dashboard-card">
        <div className="dashboard-grid">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Parameter to Forecast
            </label>
            <select
              value={selectedParameter}
              onChange={(e) => setSelectedParameter(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {parameters.map((param) => (
                <option key={param.key} value={param.key}>
                  {param.label} ({param.unit})
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Forecast Period
            </label>
            <select
              value={forecastDays}
              onChange={(e) => setForecastDays(Number(e.target.value))}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={1}>1 Day</option>
              <option value={3}>3 Days</option>
              <option value={7}>7 Days</option>
              <option value={14}>14 Days</option>
              <option value={30}>30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="dashboard-card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            {currentParam?.label} Forecast - Next {forecastDays} Day{forecastDays > 1 ? 's' : ''}
          </h3>
          {isLoading && (
            <div className="text-sm text-gray-500 flex items-center space-x-2">
              <div className="loading-spinner"></div>
              <span>Generating forecast...</span>
            </div>
          )}
        </div>

        {forecastData && !isLoading ? (
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData.predictions}>
                <defs>
                  <linearGradient id={`gradient-${selectedParameter}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentParam?.color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={currentParam?.color} stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  stroke="#6b7280"
                />
                <YAxis 
                  tickFormatter={(value) => `${value.toFixed(1)} ${currentParam?.unit}`}
                  stroke="#6b7280"
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={currentParam?.color}
                  strokeWidth={2}
                  fill={`url(#gradient-${selectedParameter})`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-96 flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {isLoading ? 'Generating forecast...' : 'Select parameters to view forecast'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Forecast Summary */}
      {forecastData && !isLoading && (
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="flex items-center space-x-3 mb-3">
              <div className="status-dot online"></div>
              <h4 className="font-semibold text-gray-900">Average Predicted Value</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {(forecastData.predictions.reduce((acc, p) => acc + p.value, 0) / forecastData.predictions.length).toFixed(2)}
              <span className="text-lg text-gray-600 ml-1">{currentParam?.unit}</span>
            </p>
          </div>

          <div className="dashboard-card">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <h4 className="font-semibold text-gray-900">Average Confidence</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {(forecastData.predictions.reduce((acc, p) => acc + p.confidence, 0) / forecastData.predictions.length * 100).toFixed(0)}%
            </p>
          </div>

          <div className="dashboard-card">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <h4 className="font-semibold text-gray-900">Trend Direction</h4>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {forecastData.predictions[0].value < forecastData.predictions[forecastData.predictions.length - 1].value 
                ? '↗ Increasing' 
                : '↘ Decreasing'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Forecast;