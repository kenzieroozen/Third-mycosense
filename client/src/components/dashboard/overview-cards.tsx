import { Card, CardContent } from '@/components/ui/card';
import { BarChart3, AlertTriangle, Zap, Map } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface StatisticsData {
  totalSamples: number;
  riskAreas: number;
  avgVoltage: number;
  coverageArea: number;
  riskDistribution: { safe: number; moderate: number; high: number };
}

export function OverviewCards() {
  const { data: statistics, isLoading } = useQuery<StatisticsData>({
    queryKey: ['/api/soil-data/statistics'],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="glassmorphism">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-muted rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-muted rounded w-1/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = statistics || {
    totalSamples: 0,
    riskAreas: 0,
    avgVoltage: 0,
    coverageArea: 0,
    riskDistribution: { safe: 0, moderate: 0, high: 0 }
  };

  const getChangeIndicator = (value: number, isPositive: boolean = true) => {
    if (value === 0) return null;
    const color = isPositive ? 'text-green-400' : 'text-red-400';
    const sign = isPositive ? '+' : '';
    return <span className={`${color} text-sm`}>{sign}{value}% from last month</span>;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="glassmorphism">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Total Samples</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-total-samples">
                {stats.totalSamples.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <div className="mt-4">
            {stats.totalSamples > 0 && getChangeIndicator(12, true)}
          </div>
        </CardContent>
      </Card>

      <Card className="glassmorphism">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Risk Areas</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-risk-areas">
                {stats.riskAreas}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
          <div className="mt-4">
            {stats.riskAreas > 0 && (
              <span className="text-red-400 text-sm">
                {stats.riskDistribution.high} high risk zones
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="glassmorphism">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Avg Voltage</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-avg-voltage">
                {stats.avgVoltage.toFixed(1)}V
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-green-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-green-400 text-sm">
              {stats.avgVoltage <= 3 ? 'Within normal range' : 'Above normal range'}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="glassmorphism">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Coverage Area</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-coverage-area">
                {stats.coverageArea.toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Map className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-green-400 text-sm">
              {stats.coverageArea > 80 ? 'Excellent coverage' : 'Good coverage'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
