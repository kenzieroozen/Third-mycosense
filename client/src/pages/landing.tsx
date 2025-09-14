import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

export default function Landing() {
  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 to-green-900/90"></div>
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-white">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4" data-testid="text-app-title">
              Mycosense
            </h1>
            <p className="text-xl text-blue-100">
              Advanced Soil Contamination Analysis Platform
            </p>
          </div>
          
          {/* Mock visualization preview */}
          <div className="glassmorphism rounded-lg p-6 max-w-md">
            <h3 className="text-lg font-semibold mb-4">Real-time Environmental Monitoring</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Voltage Levels</span>
                <span className="status-safe font-medium">Normal</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Pollutant Concentration</span>
                <span className="status-warning font-medium">Moderate</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Risk Assessment</span>
                <span className="status-safe font-medium">Low Risk</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-12">
        <div className="max-w-md mx-auto w-full">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h2>
            <p className="text-muted-foreground">
              Sign in to access your environmental data dashboard
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <Label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="w-full"
                data-testid="input-email"
              />
            </div>
            
            <div>
              <Label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="w-full"
                data-testid="input-password"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" data-testid="checkbox-remember" />
                <Label htmlFor="remember" className="text-sm text-muted-foreground">
                  Remember me
                </Label>
              </div>
              <a href="#" className="text-sm text-primary hover:underline">
                Forgot password?
              </a>
            </div>

            <Button
              onClick={handleLogin}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-sign-in"
            >
              Sign In
            </Button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground text-sm">
              Don't have an account?{' '}
              <a href="#" className="text-primary hover:underline font-medium">
                Sign up
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
