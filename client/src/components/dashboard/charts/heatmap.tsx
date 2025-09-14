import React, { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, FileImage } from 'lucide-react';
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
}

export function HeatmapChart() {
  const plotRef = useRef<HTMLDivElement>(null);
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
      if (dataPoints.length > 0 && plotRef.current) {
        renderHeatmap();
      }
    });
  }, [dataPoints]);

  const renderHeatmap = () => {
    if (!window.Plotly || !plotRef.current || dataPoints.length === 0) return;

    // Process data for heatmap
    const xValues = dataPoints.map(point => parseFloat(point.x));
    const yValues = dataPoints.map(point => parseFloat(point.y));
    const voltageValues = dataPoints.map(point => parseFloat(point.voltage));

    // Create grid for heatmap
    const uniqueX = Array.from(new Set(xValues)).sort((a, b) => a - b);
    const uniqueY = Array.from(new Set(yValues)).sort((a, b) => a - b);

    const z: number[][] = [];
    for (let i = 0; i < uniqueY.length; i++) {
      const row: number[] = [];
      for (let j = 0; j < uniqueX.length; j++) {
        const dataPoint = dataPoints.find(
          point => parseFloat(point.x) === uniqueX[j] && parseFloat(point.y) === uniqueY[i]
        );
        row.push(dataPoint ? parseFloat(dataPoint.voltage) : 0);
      }
      z.push(row);
    }

    const data = [{
      z: z,
      x: uniqueX,
      y: uniqueY,
      type: 'heatmap',
      colorscale: [
        [0, 'rgb(59, 130, 246)'],
        [0.25, 'rgb(34, 197, 94)'],
        [0.5, 'rgb(245, 158, 11)'],
        [1, 'rgb(239, 68, 68)']
      ],
      colorbar: {
        title: 'Voltage (V)',
        titleside: 'right',
        tickfont: { color: 'rgb(156, 163, 175)' },
        titlefont: { color: 'rgb(156, 163, 175)' }
      }
    }];

    const layout = {
      title: '',
      xaxis: { 
        title: 'Longitude',
        titlefont: { color: 'rgb(156, 163, 175)' },
        tickfont: { color: 'rgb(156, 163, 175)' }
      },
      yaxis: { 
        title: 'Latitude',
        titlefont: { color: 'rgb(156, 163, 175)' },
        tickfont: { color: 'rgb(156, 163, 175)' }
      },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: 'rgb(156, 163, 175)' }
    };

    window.Plotly.newPlot(plotRef.current, data, layout, {
      responsive: true,
      displayModeBar: true,
      modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'autoScale2d'],
      displaylogo: false
    });
  };

  const exportPNG = async () => {
    if (!window.Plotly || !plotRef.current) return;

    try {
      const imgData = await window.Plotly.toImage(plotRef.current, {
        format: 'png',
        width: 1200,
        height: 800
      });

      const link = document.createElement('a');
      link.download = `heatmap_${Date.now()}.png`;
      link.href = imgData;
      link.click();

      toast({
        title: "Export Successful",
        description: "Heatmap exported as PNG successfully.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export heatmap. Please try again.",
        variant: "destructive",
      });
    }
  };

  const exportCSV = async () => {
    try {
      const response = await fetch('/api/soil-data/export', {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to export data');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `heatmap_data_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Successful",
        description: "Heatmap data exported as CSV successfully.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const statistics = dataPoints.length > 0 ? {
    minVoltage: Math.min(...dataPoints.map(p => parseFloat(p.voltage))).toFixed(1),
    maxVoltage: Math.max(...dataPoints.map(p => parseFloat(p.voltage))).toFixed(1),
    avgVoltage: (dataPoints.reduce((sum, p) => sum + parseFloat(p.voltage), 0) / dataPoints.length).toFixed(1),
    totalPoints: dataPoints.length
  } : null;

  if (isLoading) {
    return (
      <div className="glassmorphism rounded-lg p-6 mb-6">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (dataPoints.length === 0) {
    return (
      <div className="glassmorphism rounded-lg p-6 mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Voltage Contamination Heatmap
        </h2>
        <div className="chart-container rounded-lg p-8 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground text-lg mb-2">No data available</p>
            <p className="text-muted-foreground text-sm">
              Upload CSV files to generate heatmap visualizations
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glassmorphism rounded-lg p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold text-foreground">
          Voltage Contamination Heatmap
        </h2>
        <div className="flex space-x-2">
          <Button
            onClick={exportPNG}
            variant="outline"
            size="sm"
            className="glassmorphism hover:bg-accent"
            data-testid="button-export-png"
          >
            <FileImage className="w-4 h-4 mr-2" />
            Export PNG
          </Button>
          <Button
            onClick={exportCSV}
            variant="outline"
            size="sm"
            className="glassmorphism hover:bg-accent"
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>
      
      <div className="chart-container rounded-lg p-4 mb-6">
        <div ref={plotRef} className="w-full h-96" data-testid="heatmap-chart"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle className="text-base">Color Scale</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-muted-foreground">Low (0-1V)</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-muted-foreground">Normal (1-3V)</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm text-muted-foreground">Elevated (3-5V)</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-muted-foreground">Critical ({'>'}5V)</span>
            </div>
          </CardContent>
        </Card>

        {statistics && (
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-base">Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Min Voltage:</span>
                <span className="text-foreground font-medium" data-testid="text-min-voltage">
                  {statistics.minVoltage}V
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Max Voltage:</span>
                <span className="text-foreground font-medium" data-testid="text-max-voltage">
                  {statistics.maxVoltage}V
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Average:</span>
                <span className="text-foreground font-medium" data-testid="text-avg-voltage">
                  {statistics.avgVoltage}V
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Data Points:</span>
                <span className="text-foreground font-medium" data-testid="text-data-points">
                  {statistics.totalPoints.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle className="text-base">Filter Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="date-range" className="text-sm text-muted-foreground">
                Date Range
              </Label>
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Last 7 days" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="3months">Last 3 months</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground mb-1">
                Voltage Range
              </Label>
              <div className="flex space-x-2">
                <Input 
                  type="number" 
                  placeholder="Min" 
                  className="flex-1"
                  data-testid="input-voltage-min"
                />
                <Input 
                  type="number" 
                  placeholder="Max" 
                  className="flex-1"
                  data-testid="input-voltage-max"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
