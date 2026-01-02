import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WaterQualityData } from '../types';

interface WaterQualityChartProps {
  data: WaterQualityData[];
  parameter: keyof Omit<WaterQualityData, 'timestamp'>;
  title: string;
  unit: string;
  color: string;
  optimalRange?: [number, number];
}

const WaterQualityChart: React.FC<WaterQualityChartProps> = ({
  data,
  parameter,
  title,
  unit,
  color,
  optimalRange
}) => {
  const formatValue = (value: number) => `${value.toFixed(2)} ${unit}`;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-gray-600">{`Time: ${new Date(label).toLocaleString()}`}</p>
          <p className="text-gray-900 font-semibold">
            {`${title}: ${formatValue(payload[0].value)}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="text-sm text-gray-600">
          Current: {formatValue(data[data.length - 1]?.[parameter] || 0)}
        </div>
      </div>
      
      {optimalRange && (
        <div className="mb-4 text-sm">
          <span className="text-gray-600">Optimal Range: </span>
          <span className="text-green-600 font-medium">
            {formatValue(optimalRange[0])} - {formatValue(optimalRange[1])}
          </span>
        </div>
      )}

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={(value) => new Date(value).toLocaleTimeString()}
              stroke="#6b7280"
            />
            <YAxis 
              tickFormatter={formatValue}
              stroke="#6b7280"
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey={parameter} 
              stroke={color} 
              strokeWidth={2}
              dot={{ fill: color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WaterQualityChart;