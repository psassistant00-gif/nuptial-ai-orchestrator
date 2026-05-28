import { CheckCircle2, Shield, UserPlus, Workflow } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const steps = [
  "Create Supabase Auth users only for approved PSPL emails.",
  "Set app_metadata.role, or user_metadata.role as fallback, to one of: admin, partner, wedding_planner_executive, client, vendor.",
  "Assign client/vendor users only to weddings they should access.",
  "Open /workspace and confirm operational data loads before team handoff.",
];

const roles = [
  ["admin", "Full platform access"],
  ["partner", "Operational workspace access"],
  ["wedding_planner_executive", "Wedding, guest, vendor, and task operations"],
  ["client", "Read-focused wedding access"],
  ["vendor", "Assigned task/file access"],
];

export default function Onboarding() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Team Onboarding</h1>
            <p className="mt-1 text-gray-600">Private deployment checklist for PSPL team access.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Setup Steps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {steps.map((step) => (
                  <div key={step} className="flex gap-3 rounded-md border p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">{step}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Role Map
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {roles.map(([role, description]) => (
                  <div key={role} className="flex items-center justify-between gap-4 rounded-md border p-3">
                    <Badge variant="outline">{role}</Badge>
                    <span className="text-right text-sm text-gray-600">{description}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Workflow className="h-5 w-5" />
                Demo Rule
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-700">
              Record the demo only after Mihika & Pancham data appears in `/workspace`, the page refreshes, and the same database-backed records remain visible.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
