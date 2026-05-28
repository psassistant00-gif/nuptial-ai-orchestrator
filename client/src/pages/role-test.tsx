// @ts-nocheck
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PermissionGate, RoleGate } from "@/components/auth/PermissionGate";
import { getUserPermissions, hasPermission } from "@/lib/permissions";
import { Shield, Users, DollarSign, Eye, Edit, Settings, Lock } from "lucide-react";

export default function RoleTestPage() {
  const { user, login, logout } = useAuth();

  const testUsers = [
    { id: 1, username: "admin", password: "admin123", name: "System Administrator", email: "admin@nuptialai.com", role: "admin", assignedEvents: null, permissions: null },
    { id: 2, username: "planner1", password: "planner123", name: "Priya Sharma", email: "priya@nuptialai.com", role: "planner", assignedEvents: ["event123", "event456"], permissions: { canViewAnalytics: true } },
    { id: 3, username: "finance", password: "finance123", name: "Rajesh Kumar", email: "rajesh@nuptialai.com", role: "finance", assignedEvents: null, permissions: null },
    { id: 4, username: "viewer1", password: "viewer123", name: "Anita Gupta", email: "anita@nuptialai.com", role: "viewer", assignedEvents: ["event123"], permissions: null },
    { id: 5, username: "client1", password: "client123", name: "Ravi & Kavya", email: "ravi.kavya@gmail.com", role: "client", assignedEvents: ["event789"], permissions: null }
  ];

  const handleRoleLogin = (testUser: any) => {
    login(testUser);
  };

  if (!user) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Role-Based Access Control Test</h1>
            <p className="text-gray-600">Login with different roles to test the permission system</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {testUsers.map((testUser) => (
              <Card key={testUser.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    {testUser.name}
                    <Badge variant="outline" className="capitalize">
                      {testUser.role}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{testUser.email}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <div className="text-sm text-gray-600">
                      <strong>Username:</strong> {testUser.username}
                    </div>
                    <div className="text-sm text-gray-600">
                      <strong>Password:</strong> {testUser.password}
                    </div>
                    {testUser.assignedEvents && (
                      <div className="text-sm text-gray-600">
                        <strong>Assigned Events:</strong> {testUser.assignedEvents.join(", ")}
                      </div>
                    )}
                  </div>
                  <Button 
                    onClick={() => handleRoleLogin(testUser)}
                    className="w-full"
                    variant={testUser.role === "admin" ? "default" : "outline"}
                  >
                    Login as {testUser.role}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const permissions = getUserPermissions(user);

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Role-Based Access Control</h1>
            <p className="text-gray-600">Currently logged in as: <strong>{user.name}</strong> ({user.role})</p>
          </div>
          <Button onClick={logout} variant="outline">
            Logout & Test Another Role
          </Button>
        </div>

        {/* User Info Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Current User Permissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Dashboard Access</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {permissions.canViewDashboard ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ View Dashboard</Badge>
                    ) : (
                      <Badge variant="secondary">✗ View Dashboard</Badge>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Financial Access</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {permissions.canViewPnL ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ View P&L</Badge>
                    ) : (
                      <Badge variant="secondary">✗ View P&L</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {permissions.canEditPnL ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ Edit P&L</Badge>
                    ) : (
                      <Badge variant="secondary">✗ Edit P&L</Badge>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Lead Management</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {permissions.canViewLeads ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ View Leads</Badge>
                    ) : (
                      <Badge variant="secondary">✗ View Leads</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {permissions.canEditLeads ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ Edit Leads</Badge>
                    ) : (
                      <Badge variant="secondary">✗ Edit Leads</Badge>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Administration</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {permissions.canAccessAdmin ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ Admin Access</Badge>
                    ) : (
                      <Badge variant="secondary">✗ Admin Access</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {permissions.canManageUsers ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">✓ Manage Users</Badge>
                    ) : (
                      <Badge variant="secondary">✗ Manage Users</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {user.assignedEvents && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold mb-2">Assigned Events</h4>
                <div className="flex gap-2">
                  {user.assignedEvents.map((eventId) => (
                    <Badge key={eventId} variant="outline">{eventId}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Permission Gates Demo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Financial Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PermissionGate permission="canViewPnL" showError>
                <div className="text-green-600 p-4 bg-green-50 rounded-lg">
                  ✓ You have access to the P&L Dashboard! You can view financial data and revenue analytics.
                </div>
              </PermissionGate>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Lead Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PermissionGate permission="canViewLeads" showError>
                <div className="text-green-600 p-4 bg-green-50 rounded-lg">
                  ✓ You can access the Leads Pipeline! 
                  {hasPermission(user, "canEditLeads") 
                    ? " You can also create and edit leads."
                    : " You have read-only access."
                  }
                </div>
              </PermissionGate>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Admin Panel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RoleGate allowedRoles={["admin"]} showError>
                <div className="text-green-600 p-4 bg-green-50 rounded-lg">
                  ✓ You have admin access! You can manage all system settings and user permissions.
                </div>
              </RoleGate>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Analytics Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PermissionGate permission="canViewAnalytics" showError>
                <div className="text-green-600 p-4 bg-green-50 rounded-lg">
                  ✓ You can view analytics and business insights!
                </div>
              </PermissionGate>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Test */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Navigation Access Test</CardTitle>
            <CardDescription>
              Check the sidebar to see which navigation items are available for your role.
              Different roles will see different menu options based on their permissions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="p-3 bg-gray-50 rounded">
                <strong>Admin Role:</strong> Full access to all features including P&L, Admin Panel, and Analytics
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <strong>Planner Role:</strong> Event management, leads, tasks, but no financial access
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <strong>Finance Role:</strong> P&L dashboard, analytics, and vendor management for budget tracking
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <strong>Viewer/Client:</strong> Limited read-only access to assigned events and guest information
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}