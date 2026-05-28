import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Check, Edit, X } from "lucide-react";
import type { Wedding, Guest } from "@shared/schema";

interface GuestManagementProps {
  wedding: Wedding;
  onAddGuest: () => void;
}

export default function GuestManagement({ wedding, onAddGuest }: GuestManagementProps) {
  const { data: guests = [] } = useQuery<Guest[]>({
    queryKey: [`/api/weddings/${wedding.id}/guests`],
  });

  const confirmedGuests = guests.filter((guest: Guest) => guest.rsvpStatus === "confirmed");
  const pendingGuests = guests.filter((guest: Guest) => guest.rsvpStatus === "pending");
  const declinedGuests = guests.filter((guest: Guest) => guest.rsvpStatus === "declined");

  const getActivityIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Check className="w-4 h-4 text-green-600" />;
      case "pending":
        return <Edit className="w-4 h-4 text-blue-600" />;
      case "declined":
        return <X className="w-4 h-4 text-red-600" />;
      default:
        return <Edit className="w-4 h-4 text-blue-600" />;
    }
  };

  const getActivityBgColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100";
      case "pending":
        return "bg-blue-100";
      case "declined":
        return "bg-red-100";
      default:
        return "bg-blue-100";
    }
  };

  const getActivityDescription = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmed attendance";
      case "pending":
        return "Updated dietary preferences";
      case "declined":
        return "Declined invitation";
      default:
        return "No recent activity";
    }
  };

  // Get recent activity (last 3 guests with activity)
  const recentActivity = guests.slice(0, 3);

  return (
    <Card className="border-blush-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-serif font-semibold text-gray-800">
            Guest Management
          </CardTitle>
          <Button
            onClick={onAddGuest}
            className="bg-blush-200 text-gray-700 hover:bg-blush-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Guest
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* RSVP Status Overview */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">{confirmedGuests.length}</p>
            <p className="text-xs text-green-700">Confirmed</p>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <p className="text-2xl font-bold text-yellow-600">{pendingGuests.length}</p>
            <p className="text-xs text-yellow-700">Pending</p>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <p className="text-2xl font-bold text-red-600">{declinedGuests.length}</p>
            <p className="text-xs text-red-700">Declined</p>
          </div>
        </div>

        {/* Recent Guest Activity */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-700">Recent Activity</h4>
          {recentActivity.length > 0 ? (
            recentActivity.map((guest: Guest) => (
              <div
                key={guest.id}
                className="flex items-center justify-between py-2 border-b border-blush-100"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${getActivityBgColor(guest.rsvpStatus || "pending")} rounded-full flex items-center justify-center`}>
                    {getActivityIcon(guest.rsvpStatus || "pending")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{guest.name}</p>
                    <p className="text-xs text-gray-500">{getActivityDescription(guest.rsvpStatus || "pending")}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">2h ago</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">No recent activity</p>
          )}
        </div>

        <Button
          variant="ghost"
          className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
        >
          View Full Guest List →
        </Button>
      </CardContent>
    </Card>
  );
}
