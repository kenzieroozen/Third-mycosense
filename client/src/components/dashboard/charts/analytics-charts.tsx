import React, { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

declare global {
  interface Window {
    Plotly: any;
  }
}

interface SoilDataPoint {
  x: string;
  y: string;
  voltage: string;
  pollutant: string;
  riskLevel: string;
  createdAt: string;
}

export function AnalyticsCharts() {
  const pollutantChartRef = useRef<HTMLDivElement>(null);
  const voltageChartRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: dataPoints = [], isLoading } = useQuery<SoilDataPoint[]>({
    queryKey: ['/api/soil-data/points'],
  });

  useEffect(() => {
    const loadPlotly = async () => {
      if (!window.Plotly) {
        const script = document.createElement('script');
        script.src = 'https://cdn.plot.ly/plotly-latest.min.js';
        script.async = true;
        document.head.appendChild(script);
        
        return new Promise((resolve) => {
          script.onload = resolve;
        });
      }
    };

    loadPlotly().then(() => {
      if (dataPoints.length > 0) {
        renderPollutantChart();
        renderVoltageChart();
      }
    });
  }, [dataPoints]);

  const renderPollutantChart = () => {
    if (!window.Plotly || !pollutantChartRef.current || dataPoints.length === 0) return;

    // Group pollutant data by risk level
    const riskGroups = dataPoints.reduce((acc, point) => {
      const level = point.riskLevel;
      if (!acc[level]) acc[level] = [];
      acc[level].push(parseFloat(point.pollutant));
      return acc;
    }, {} as Record<string, number[]>);

    // Calculate averages
    const riskLevels = ['safe', 'moderate', 'high'];
    const averages = riskLevels.map(level => {
      const values = riskGroups[level] || [];
      return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
    });

    const colors = ['rgb(34, 197, 94)', 'rgb(245, 158, 11)', 'rgb(239, 68, 68)'];

    const data = [{
      x: ['Safe', 'Moderate', 'High'],
      y: averages,
      type: 'bar',
      marker: {
        color: colors
      }
    }];

    const layout = {
      title: '',
      xaxis: { 
        title: 'Risk Level',
        titlefont: { color: 'rgb(156, 163, 175)' },
        tickfont: { color: 'rgb(156, 163, 175)' }
      },
      yaxis: { 
        title: 'Avg Pollutant Concentration (mg/L)',
        titlefont: { color: 'rgb(156, 163, 175)' },
        tickfont: { color: 'rgb(156, 163, 175)' }
      },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: 'rgb(156, 163, 175)' }
    };

    window.Plotly.newPlot(pollutantChartRef.current, data, layout, {
      responsive: true,
      displayModeBar: true,
      modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'autoScale2d'],
      displaylogo: false
    });
  };

  const renderVoltageChart = () => {
    if (!window.Plotly || !voltageChartRef.current || dataPoints.length === 0) return;

    // Sort data by date and calculate daily averages
    const sortedData = [...dataPoints].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const dailyData = sortedData.reduce((acc, point) => {
      const date = new Date(point.createdAt).toISOString().split('T')[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(parseFloat(point.voltage));
      return acc;
    }, {} as Record<string, number[]>);

    const dates = Object.keys(dailyData).sort();
    const averages = dates.map(date => {
      const values = dailyData[date];
      return values.reduce((sum, val) => sum + val, 0) / values.length;
    });

    const data = [{
      x: dates,
      y: averages,
      type: 'scatter',
      mode: 'lines+markers',
      line: { color: 'rgb(59, 130, 246)', width: 3 },
      marker: { color: 'rgb(59, 130, 246)', size: 6 }
    }];

    const layout = {
      title: '',
      xaxis: { 
        title: 'Date',
        titlefont: { color: 'rgb(156, 163, 175)' },
        tickfont: { color: 'rgb(156, 163, 175)' }
      },
      yaxis: { 
        title: 'Average Voltage (V)',
        titlefont: { color: 'rgb(156, 163, 175)' },
        tickfont: { color: 'rgb(156, 163, 175)' }
      },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: 'rgb(156, 163, 175)' }
    };

    window.Plotly.newPlot(voltageChartRef.current, data, layout, {
      responsive: true,
      displayModeBar: true,
      modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'autoScale2d'],
      displaylogo: false
    });
  };

  const exportChart = async (chartRef: React.RefObject<HTMLDivElement>, filename: string) => {
    if (!window.Plotly || !chartRef.current) return;

    try {
      const imgData = await window.Plotly.toImage(chartRef.current, {
        format: 'png',
        width: 800,
        height: 600
      });

      const link = document.createElement('a');
      link.download = `${filename}_${Date.now()}.png`;
      link.href = imgData;
      link.click();

      toast({
        title: "Export Successful",
        description: "Chart exported successfully.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export chart. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {[...Array(2)].map((_, i) => (
          <Card key={i} className="glassmorphism">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
                <div className="h-64 bg-muted rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (dataPoints.length === 0) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Pollutant Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="chart-container rounded-lg p-8 flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground">No data available</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Voltage Trend Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="chart-container rounded-lg p-8 flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground">No data available</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <Card className="glassmorphism">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Pollutant Distribution</CardTitle>
            <Button
              onClick={() => exportChart(pollutantChartRef, 'pollutant_distribution')}
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80"
              data-testid="button-export-pollutant-chart"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="chart-container rounded-lg p-4">
            <div ref={pollutantChartRef} className="w-full h-64" data-testid="pollutant-chart"></div>
          </div>
        </CardContent>
      </Card>

      <Card className="glassmorphism">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Voltage Trend Over Time</CardTitle>
            <Button
              onClick={() => exportChart(voltageChartRef, 'voltage_trend')}
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80"
              data-testid="button-export-voltage-chart"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="chart-container rounded-lg p-4">
            <div ref={voltageChartRef} className="w-full h-64" data-testid="voltage-trend-chart"></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
