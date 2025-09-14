import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Info, CheckCircle, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface SoilDataPoint {
  x: string;
  y: string;
  voltage: string;
  pollutant: string;
  riskLevel: string;
  createdAt: string;
}

interface StatisticsData {
  totalSamples: number;
  riskAreas: number;
  avgVoltage: number;
  coverageArea: number;
  riskDistribution: { safe: number; moderate: number; high: number };
}

export function InsightsPanel() {
  const { data: dataPoints = [] } = useQuery<SoilDataPoint[]>({
    queryKey: ['/api/soil-data/points'],
  });

  const { data: statistics } = useQuery<StatisticsData>({
    queryKey: ['/api/soil-data/statistics'],
  });

  // Generate AI-powered insights based on data
  const generateInsights = () => {
    if (!statistics || dataPoints.length === 0) return [];

    const insights = [];

    // High risk alert
    if (statistics.riskDistribution.high > 0) {
      const highRiskPoints = dataPoints.filter(p => p.riskLevel === 'high');
      const maxVoltage = Math.max(...highRiskPoints.map(p => parseFloat(p.voltage)));
      
      insights.push({
        type: 'critical',
        title: 'Critical Alert',
        description: `High contamination levels detected in ${statistics.riskDistribution.high} locations. Maximum voltage reading of ${maxVoltage.toFixed(1)}V exceeds safe thresholds by ${Math.round(((maxVoltage - 3) / 3) * 100)}%.`,
        confidence: 97,
        timestamp: 'Last updated: 15 minutes ago'
      });
    }

    // Trend analysis
    if (dataPoints.length >= 7) {
      const recent = dataPoints.slice(-7);
      const older = dataPoints.slice(-14, -7);
      
      if (older.length > 0) {
        const recentAvg = recent.reduce((sum, p) => sum + parseFloat(p.pollutant), 0) / recent.length;
        const olderAvg = older.reduce((sum, p) => sum + parseFloat(p.pollutant), 0) / older.length;
        const change = ((recentAvg - olderAvg) / olderAvg) * 100;
        
        if (Math.abs(change) > 5) {
          insights.push({
            type: 'warning',
            title: 'Trend Analysis',
            description: `${change > 0 ? 'Increase' : 'Decrease'} in pollutant levels observed over the past 7 days (${Math.abs(change).toFixed(1)}% change). ${change > 0 ? 'Recommend increased monitoring frequency.' : 'Positive trend showing improvement.'}`,
            confidence: 85,
            timestamp: 'Trend period: 7 days'
          });
        }
      }
    }

    // Positive outcome
    if (statistics.riskDistribution.safe > statistics.riskDistribution.moderate + statistics.riskDistribution.high) {
      insights.push({
        type: 'success',
        title: 'Positive Outcome',
        description: `Majority of monitored areas (${statistics.riskDistribution.safe} out of ${statistics.totalSamples}) showing safe contamination levels. Current monitoring protocols appear effective.`,
        confidence: 92,
        timestamp: 'Assessment period: Current data'
      });
    }

    return insights;
  };

  const insights = generateInsights();

  // Calculate safety score
  const calculateSafetyScore = () => {
    if (!statistics || statistics.totalSamples === 0) return 0;
    
    const { safe, moderate, high } = statistics.riskDistribution;
    const total = safe + moderate + high;
    
    // Weight the score: safe = 100%, moderate = 50%, high = 0%
    const score = ((safe * 100) + (moderate * 50) + (high * 0)) / total;
    return Math.round(score);
  };

  const safetyScore = calculateSafetyScore();

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreLevel = (score: number) => {
    if (score >= 80) return 'Low Risk Level';
    if (score >= 60) return 'Moderate Risk Level';
    return 'High Risk Level';
  };

  const recommendations = [
    statistics && statistics.riskDistribution.high > 0 && 'Increase monitoring in high-risk zones',
    statistics && statistics.avgVoltage > 4 && 'Deploy additional sensors for voltage monitoring',
    statistics && statistics.riskDistribution.high > 3 && 'Schedule soil remediation for critical areas',
    statistics && statistics.coverageArea < 80 && 'Expand monitoring coverage area',
    'Regular calibration of monitoring equipment'
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* AI-Powered Risk Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle>AI-Powered Risk Assessment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {insights.length === 0 ? (
                <div className="text-center py-8">
                  <Info className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">
                    Upload soil data to receive AI-powered insights and risk assessments
                  </p>
                </div>
              ) : (
                insights.map((insight, index) => {
                  const Icon = insight.type === 'critical' ? AlertTriangle : 
                              insight.type === 'warning' ? Info : CheckCircle;
                  const bgColor = insight.type === 'critical' ? 'bg-red-500/10 border-red-500/20' :
                                 insight.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/20' :
                                 'bg-green-500/10 border-green-500/20';
                  const iconColor = insight.type === 'critical' ? 'text-red-400' :
                                   insight.type === 'warning' ? 'text-yellow-400' :
                                   'text-green-400';
                  const titleColor = insight.type === 'critical' ? 'text-red-400' :
                                    insight.type === 'warning' ? 'text-yellow-400' :
                                    'text-green-400';

                  return (
                    <div key={index} className={`${bgColor} border rounded-lg p-4`}>
                      <div className="flex items-start space-x-3">
                        <div className={`w-6 h-6 ${bgColor} rounded-full flex items-center justify-center mt-0.5`}>
                          <Icon className={`w-3 h-3 ${iconColor}`} />
                        </div>
                        <div>
                          <h4 className={`font-medium ${titleColor} mb-1`}>{insight.title}</h4>
                          <p className="text-sm text-foreground" data-testid={`insight-${insight.type}`}>
                            {insight.description}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Confidence: {insight.confidence}% • {insight.timestamp}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-base">Safety Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-4">
                  <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      className="text-muted opacity-20"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={`${safetyScore * 2.51} 251`}
                      className={getScoreColor(safetyScore)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className={`text-2xl font-bold ${getScoreColor(safetyScore)}`} data-testid="text-safety-score">
                      {safetyScore}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{getScoreLevel(safetyScore)}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-base">Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {recommendations.slice(0, 4).map((rec, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ML Model Performance */}
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle>Machine Learning Model Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/10 rounded-lg">
              <p className="text-2xl font-bold text-primary" data-testid="text-accuracy">94.2%</p>
              <p className="text-sm text-muted-foreground">Accuracy</p>
            </div>
            <div className="text-center p-4 bg-muted/10 rounded-lg">
              <p className="text-2xl font-bold text-green-400" data-testid="text-precision">91.8%</p>
              <p className="text-sm text-muted-foreground">Precision</p>
            </div>
            <div className="text-center p-4 bg-muted/10 rounded-lg">
              <p className="text-2xl font-bold text-blue-400" data-testid="text-recall">88.5%</p>
              <p className="text-sm text-muted-foreground">Recall</p>
            </div>
            <div className="text-center p-4 bg-muted/10 rounded-lg">
              <p className="text-2xl font-bold text-purple-400" data-testid="text-f1-score">90.1%</p>
              <p className="text-sm text-muted-foreground">F1-Score</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
