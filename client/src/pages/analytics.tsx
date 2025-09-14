import { useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { AnalyticsCharts } from '@/components/dashboard/charts/analytics-charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter } from 'lucide-react';

interface SoilDataPoint {
  id: string;
  x: string;
  y: string;
  voltage: string;
  pollutant: string;
  riskLevel: string;
  createdAt: string;
}

export default function Analytics() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: dataPoints = [], isLoading: dataLoading } = useQuery<SoilDataPoint[]>({
    queryKey: ['/api/soil-data/points'],
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRiskBadgeClass = (riskLevel: string) => {
    switch (riskLevel) {
      case 'safe':
        return 'status-safe px-2 py-1 rounded-full text-xs bg-green-500/20';
      case 'moderate':
        return 'status-warning px-2 py-1 rounded-full text-xs bg-yellow-500/20';
      case 'high':
        return 'status-danger px-2 py-1 rounded-full text-xs bg-red-500/20';
      default:
        return 'px-2 py-1 rounded-full text-xs bg-muted';
    }
  };

  const recentMeasurements = dataPoints.slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            title="Analytics Dashboard"
            subtitle="Detailed charts and data analysis"
            showExport={true}
          />
          
          <main className="flex-1 overflow-y-auto p-6">
            <AnalyticsCharts />

            {/* Data Table */}
            <Card className="glassmorphism">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Recent Measurements</CardTitle>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Search..."
                        className="pl-10 bg-input border-border"
                        data-testid="input-search"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="glassmorphism hover:bg-accent"
                      data-testid="button-filter"
                    >
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {dataLoading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex justify-between items-center py-3 px-4 border-b border-border/50">
                          <div className="h-4 bg-muted rounded w-24"></div>
                          <div className="h-4 bg-muted rounded w-16"></div>
                          <div className="h-4 bg-muted rounded w-20"></div>
                          <div className="h-4 bg-muted rounded w-16"></div>
                          <div className="h-4 bg-muted rounded w-32"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentMeasurements.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No measurements available</p>
                    <p className="text-muted-foreground text-sm">
                      Upload CSV files to view measurement data
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">
                            Location (X, Y)
                          </th>
                          <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">
                            Voltage
                          </th>
                          <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">
                            Pollutant
                          </th>
                          <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">
                            Risk Level
                          </th>
                          <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">
                            Timestamp
                          </th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {recentMeasurements.map((point) => (
                          <tr key={point.id} className="border-b border-border/50" data-testid={`measurement-row-${point.id}`}>
                            <td className="py-3 px-4 text-foreground">
                              ({parseFloat(point.x).toFixed(1)}, {parseFloat(point.y).toFixed(1)})
                            </td>
                            <td className="py-3 px-4 text-foreground" data-testid="text-voltage">
                              {parseFloat(point.voltage).toFixed(1)}V
                            </td>
                            <td className="py-3 px-4 text-foreground" data-testid="text-pollutant">
                              {parseFloat(point.pollutant).toFixed(2)} mg/L
                            </td>
                            <td className="py-3 px-4">
                              <span className={getRiskBadgeClass(point.riskLevel)} data-testid="badge-risk-level">
                                {point.riskLevel.charAt(0).toUpperCase() + point.riskLevel.slice(1)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-muted-foreground" data-testid="text-timestamp">
                              {formatDate(point.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
