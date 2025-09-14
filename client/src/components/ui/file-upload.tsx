import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onUpload: (file: File) => Promise<void>;
  accept?: string;
  maxSize?: number;
  disabled?: boolean;
}

export function FileUpload({ 
  onFileSelect, 
  onUpload, 
  accept = '.csv',
  maxSize = 10 * 1024 * 1024, // 10MB
  disabled = false 
}: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxSize,
    multiple: false,
    disabled: disabled || uploading
  });

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);

      await onUpload(selectedFile);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Reset after upload
      setTimeout(() => {
        setSelectedFile(null);
        setUploadProgress(0);
        setUploading(false);
      }, 1000);
    } catch (error) {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadProgress(0);
  };

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={`upload-zone rounded-lg p-12 text-center cursor-pointer transition-all ${
            isDragActive ? 'border-primary bg-primary/5' : ''
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          data-testid="file-upload-zone"
        >
          <input {...getInputProps()} data-testid="file-input" />
          <div className="mx-auto w-16 h-16 mb-4">
            <Upload className="w-full h-full text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">
            {isDragActive ? 'Drop your CSV file here' : 'Drop your CSV files here'}
          </h3>
          <p className="text-muted-foreground mb-4">or click to browse your computer</p>
          <Button
            type="button"
            disabled={disabled}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-choose-files"
          >
            Choose Files
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Supported format: CSV with columns (x, y, voltage, pollutant)
          </p>
        </div>
      ) : (
        <div className="glassmorphism rounded-lg p-6" data-testid="file-selected">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-primary" />
              <div>
                <p className="text-foreground font-medium" data-testid="text-filename">
                  {selectedFile.name}
                </p>
                <p className="text-muted-foreground text-sm">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            {!uploading && (
              <Button
                variant="ghost"
                size="sm"
                onClick={removeFile}
                className="text-muted-foreground hover:text-destructive"
                data-testid="button-remove-file"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {uploading && (
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-foreground">Uploading...</span>
                <span className="text-muted-foreground">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}

          {!uploading && (
            <Button
              onClick={handleUpload}
              disabled={uploading || disabled}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-upload"
            >
              Upload and Process
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
