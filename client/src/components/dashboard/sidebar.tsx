import { Link, useLocation } from 'wouter';
import { 
  Home, 
  Upload, 
  MapPin, 
  BarChart3, 
  Brain, 
  User, 
  LogOut 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navigationItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/upload', label: 'Upload Data', icon: Upload },
  { path: '/heatmap', label: 'Heatmap', icon: MapPin },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/insights', label: 'Insights', icon: Brain },
  { path: '/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const [location] = useLocation();

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-screen">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary" data-testid="text-app-name">
          Mycosense
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Environmental Analysis
        </p>
      </div>

      <nav className="px-4 space-y-2 flex-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link key={item.path} href={item.path}>
              <a
                className={`
                  flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                  ${isActive 
                    ? 'sidebar-active text-foreground' 
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }
                `}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
}
