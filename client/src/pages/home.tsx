import { useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { OverviewCards } from '@/components/dashboard/overview-cards';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { isUnauthorizedError } from '@/lib/authUtils';

interface SoilDataUpload {
  id: string;
  originalFilename: string;
  totalRows: number;
  uploadedAt: string;
}

interface StatisticsData {
  totalSamples: number;
  riskAreas: number;
  avgVoltage: number;
  coverageArea: number;
  riskDistribution: { safe: number; moderate: number; high: number };
}

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: uploads = [] } = useQuery<SoilDataUpload[]>({
    queryKey: ['/api/soil-data/uploads'],
    retry: false,
  });

  const { data: statistics } = useQuery<StatisticsData>({
    queryKey: ['/api/soil-data/statistics'],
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

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const uploaded = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - uploaded.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  const recentUploads = uploads.slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            title="Dashboard Overview"
            subtitle="Monitor soil contamination levels and environmental data"
            showExport={statistics && statistics.totalSamples > 0}
          />
          
          <main className="flex-1 overflow-y-auto p-6">
            <OverviewCards />

            {/* Recent Activity & Risk Assessment */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glassmorphism">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recentUploads.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No recent activity</p>
                      <p className="text-muted-foreground text-sm">
                        Upload your first CSV file to get started
                      </p>
                    </div>
                  ) : (
                    recentUploads.map((upload) => (
                      <div key={upload.id} className="flex items-center space-x-3" data-testid={`activity-${upload.id}`}>
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-foreground text-sm">
                            New data uploaded: {upload.originalFilename}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            {formatTimeAgo(upload.uploadedAt)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  
                  {statistics && statistics.riskAreas > 0 && (
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-foreground text-sm">
                          Alert: {statistics.riskAreas} risk areas detected
                        </p>
                        <p className="text-muted-foreground text-xs">Based on latest analysis</p>
                      </div>
                    </div>
                  )}
                  
                  {uploads.length > 0 && (
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-foreground text-sm">
                          Analysis complete: Environmental risk assessment
                        </p>
                        <p className="text-muted-foreground text-xs">Latest data processed</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="glassmorphism">
                <CardHeader>
                  <CardTitle>Risk Assessment Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!statistics || statistics.totalSamples === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No risk data available</p>
                      <p className="text-muted-foreground text-sm">
                        Upload soil data to generate risk assessments
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between p-3 bg-safe rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                          <span className="text-foreground font-medium">Safe Zones</span>
                        </div>
                        <span className="text-green-400 font-bold" data-testid="text-safe-zones">
                          {statistics.riskDistribution.safe} areas
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-warning rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                          <span className="text-foreground font-medium">Moderate Risk</span>
                        </div>
                        <span className="text-yellow-400 font-bold" data-testid="text-moderate-zones">
                          {statistics.riskDistribution.moderate} areas
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-danger rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                          <span className="text-foreground font-medium">High Risk</span>
                        </div>
                        <span className="text-red-400 font-bold" data-testid="text-high-risk-zones">
                          {statistics.riskDistribution.high} areas
                        </span>
                      </div>
                      <div className="mt-6">
                        <Button
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                          onClick={() => window.location.href = '/insights'}
                          data-testid="button-view-detailed-report"
                        >
                          View Detailed Report
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
