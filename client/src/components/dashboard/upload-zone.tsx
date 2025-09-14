import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUpload } from '@/components/ui/file-upload';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface SoilDataUpload {
  id: string;
  originalFilename: string;
  totalRows: number;
  uploadedAt: string;
}

export function UploadZone() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: uploads = [], isLoading: uploadsLoading } = useQuery<SoilDataUpload[]>({
    queryKey: ['/api/soil-data/uploads'],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('csvFile', file);
      
      const response = await apiRequest('POST', '/api/soil-data/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload Successful",
        description: `File uploaded successfully. ${data.upload.validRows} rows processed.`,
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/soil-data/uploads'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soil-data/points'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soil-data/statistics'] });
      
      setSelectedFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleUpload = async (file: File) => {
    await uploadMutation.mutateAsync(file);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const uploaded = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - uploaded.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Less than an hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Upload Zone */}
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle className="text-2xl">Upload Soil Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <FileUpload
            onFileSelect={handleFileSelect}
            onUpload={handleUpload}
            disabled={uploadMutation.isPending}
          />

          {/* Upload Requirements */}
          <div className="bg-muted/20 rounded-lg p-6">
            <h4 className="font-medium text-foreground mb-3">CSV File Requirements:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Column headers: x, y, voltage, pollutant</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>X, Y coordinates for spatial mapping</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Voltage measurements in Volts</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Pollutant concentration values</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Recent Uploads */}
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle>Recent Uploads</CardTitle>
        </CardHeader>
        <CardContent>
          {uploadsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center justify-between p-4 bg-muted/10 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-muted rounded-lg"></div>
                      <div>
                        <div className="h-4 bg-muted rounded w-32 mb-1"></div>
                        <div className="h-3 bg-muted rounded w-24"></div>
                      </div>
                    </div>
                    <div className="h-8 bg-muted rounded w-24"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : uploads.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No uploads yet</p>
              <p className="text-muted-foreground text-sm">
                Upload your first CSV file to get started
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {uploads.map((upload) => (
                <div
                  key={upload.id}
                  className="flex items-center justify-between p-4 bg-muted/10 rounded-lg"
                  data-testid={`upload-item-${upload.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-foreground font-medium" data-testid="text-upload-filename">
                        {upload.originalFilename}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        {upload.totalRows.toLocaleString()} rows • Uploaded {getTimeAgo(upload.uploadedAt)}
                      </p>
                    </div>
                  </div>
                  <button className="text-primary hover:text-primary/80 text-sm font-medium">
                    View Analysis
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
