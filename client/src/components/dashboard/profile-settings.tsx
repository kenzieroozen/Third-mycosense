import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';

interface SoilDataUpload {
  id: string;
}

export function ProfileSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: (user as any)?.firstName || '',
    lastName: (user as any)?.lastName || '',
    email: (user as any)?.email || '',
    organization: 'Environmental Research Institute',
    role: 'Senior Environmental Scientist'
  });
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    autoSaveReports: true,
    darkMode: true
  });

  const { data: uploads = [] } = useQuery<SoilDataUpload[]>({
    queryKey: ['/api/soil-data/uploads'],
  });

  const handleSave = () => {
    // In a real app, this would make an API call to update the user profile
    toast({
      title: "Profile Updated",
      description: "Your profile has been successfully updated.",
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      firstName: (user as any)?.firstName || '',
      lastName: (user as any)?.lastName || '',
      email: (user as any)?.email || '',
      organization: 'Environmental Research Institute',
      role: 'Senior Environmental Scientist'
    });
    setIsEditing(false);
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
  };

  const getMemberSince = () => {
    if ((user as any)?.createdAt) {
      return new Date((user as any).createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      });
    }
    return 'Jan 2023';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2">
          <Card className="glassmorphism">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Profile Information</CardTitle>
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="outline"
                    size="sm"
                    data-testid="button-edit-profile"
                  >
                    Edit Profile
                  </Button>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Picture */}
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={(user as any)?.profileImageUrl} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg font-medium">
                    {getInitials(formData.firstName, formData.lastName)}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <Button variant="outline" size="sm">
                    Change Photo
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    disabled={!isEditing}
                    data-testid="input-first-name"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    disabled={!isEditing}
                    data-testid="input-last-name"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!isEditing}
                  data-testid="input-email"
                />
              </div>

              <div>
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  disabled={!isEditing}
                  data-testid="input-organization"
                />
              </div>

              <div>
                <Label htmlFor="role">Role</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })} disabled={!isEditing}>
                  <SelectTrigger data-testid="select-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Senior Environmental Scientist">Senior Environmental Scientist</SelectItem>
                    <SelectItem value="Research Analyst">Research Analyst</SelectItem>
                    <SelectItem value="Lab Technician">Lab Technician</SelectItem>
                    <SelectItem value="Project Manager">Project Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isEditing && (
                <div className="flex justify-end space-x-4">
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    data-testid="button-save"
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Profile Stats & Settings */}
        <div className="space-y-6">
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-base">Account Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground text-sm">Data Uploads</span>
                <span className="text-foreground font-medium" data-testid="text-upload-count">
                  {uploads.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-sm">Analyses Run</span>
                <span className="text-foreground font-medium" data-testid="text-analyses-count">
                  {Math.floor(uploads.length * 1.2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-sm">Reports Generated</span>
                <span className="text-foreground font-medium" data-testid="text-reports-count">
                  {Math.floor(uploads.length * 0.7)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground text-sm">Member Since</span>
                <span className="text-foreground font-medium" data-testid="text-member-since">
                  {getMemberSince()}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-base">Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">Email Notifications</span>
                <Switch
                  checked={preferences.emailNotifications}
                  onCheckedChange={(checked) => 
                    setPreferences({ ...preferences, emailNotifications: checked })
                  }
                  data-testid="switch-email-notifications"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">Auto-save Reports</span>
                <Switch
                  checked={preferences.autoSaveReports}
                  onCheckedChange={(checked) => 
                    setPreferences({ ...preferences, autoSaveReports: checked })
                  }
                  data-testid="switch-auto-save"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-foreground">Dark Mode</span>
                <Switch
                  checked={preferences.darkMode}
                  onCheckedChange={(checked) => 
                    setPreferences({ ...preferences, darkMode: checked })
                  }
                  data-testid="switch-dark-mode"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-base">Security</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <button className="w-full text-left text-sm text-foreground hover:text-primary transition-colors">
                Change Password
              </button>
              <button className="w-full text-left text-sm text-foreground hover:text-primary transition-colors">
                Enable 2FA
              </button>
              <button className="w-full text-left text-sm text-destructive hover:text-destructive/80 transition-colors">
                Delete Account
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
