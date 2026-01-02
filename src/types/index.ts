export interface WaterQualityData {
  timestamp: string;
  ph: number;
  salinity: number;
  temperature: number;
  dissolvedOxygen: number;
  turbidity: number;
  conductivity: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

export interface ForecastData {
  parameter: string;
  predictions: {
    timestamp: string;
    value: number;
    confidence: number;
  }[];
}