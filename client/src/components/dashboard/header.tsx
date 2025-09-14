import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface HeaderProps {
  title: string;
  subtitle: string;
  showExport?: boolean;
  onExport?: () => void;
}

export function Header({ title, subtitle, showExport = false, onExport }: HeaderProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleExport = async () => {
    if (onExport) {
      onExport();
    } else {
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
        a.download = `soil_data_export_${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast({
          title: "Export Successful",
          description: "Your data has been exported successfully.",
        });
      } catch (error) {
        toast({
          title: "Export Failed",
          description: "Failed to export data. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
  };

  const getDisplayName = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    if (firstName) return firstName;
    if (lastName) return lastName;
    return 'User';
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">
            {title}
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="text-page-subtitle">
            {subtitle}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {showExport && (
            <Button
              onClick={handleExport}
              variant="outline"
              size="sm"
              className="glassmorphism hover:bg-accent"
              data-testid="button-export-data"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          )}
          <div className="flex items-center space-x-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={(user as any)?.profileImageUrl} />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                {getInitials((user as any)?.firstName, (user as any)?.lastName)}
              </AvatarFallback>
            </Avatar>
            <span className="text-foreground font-medium" data-testid="text-username">
              {getDisplayName((user as any)?.firstName, (user as any)?.lastName)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
