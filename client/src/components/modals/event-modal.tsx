import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { X, Filter } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Wedding, Event, Guest, Vendor } from "@shared/schema";

interface EventModalProps {
  event: Event;
  wedding: Wedding;
  onClose: () => void;
}

export default function EventModal({ event, wedding, onClose }: EventModalProps) {
  const [decorTheme, setDecorTheme] = useState(event.decorTheme || "");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: guests = [] } = useQuery<Guest[]>({
    queryKey: [`/api/weddings/${wedding.id}/guests`],
  });

  const { data: vendors = [] } = useQuery<Vendor[]>({
    queryKey: [`/api/weddings/${wedding.id}/vendors`],
  });

  const updateEventMutation = useMutation({
    mutationFn: (data: Partial<Event>) =>
      apiRequest("PATCH", `/api/events/${event.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/weddings/${wedding.id}/events`] });
      toast({
        title: "Event updated",
        description: "Event details have been saved successfully.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update event details.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateEventMutation.mutate({
      decorTheme,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-700">Yes</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>;
      case "declined":
        return <Badge className="bg-red-100 text-red-700">No</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
    }
  };

  const getVendorStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-700">Confirmed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-serif font-semibold text-gray-800">
                {event.name}
              </DialogTitle>
              <p className="text-gray-600 mt-1">
                Day {event.day} • {event.startTime} - {event.endTime}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
          {/* Event Details */}
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-3">Decor Theme</h4>
              <Textarea
                value={decorTheme}
                onChange={(e) => setDecorTheme(e.target.value)}
                rows={3}
                placeholder="Describe the decoration theme and setup..."
                className="w-full"
              />
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-3">Vendor Assignments</h4>
              <div className="space-y-2">
                {vendors.slice(0, 3).map((vendor: any) => (
                  <div
                    key={vendor.id}
                    className="flex items-center justify-between p-3 bg-blush-50 rounded-lg"
                  >
                    <span className="text-sm text-gray-700">
                      {vendor.category}: {vendor.name}
                    </span>
                    {getVendorStatusBadge(vendor.status)}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-3">Task Checklist</h4>
              <div className="space-y-2">
                <label className="flex items-center space-x-3">
                  <Checkbox defaultChecked />
                  <span className="text-sm text-gray-700 line-through">Confirm stage setup</span>
                </label>
                <label className="flex items-center space-x-3">
                  <Checkbox />
                  <span className="text-sm text-gray-700">Test sound system</span>
                </label>
                <label className="flex items-center space-x-3">
                  <Checkbox />
                  <span className="text-sm text-gray-700">Arrange seating for elderly guests</span>
                </label>
                <label className="flex items-center space-x-3">
                  <Checkbox />
                  <span className="text-sm text-gray-700">Coordinate with bartender</span>
                </label>
              </div>
            </div>
          </div>

          {/* Guest List for Event */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-800">
                Guest List ({event.expectedGuests} invited)
              </h4>
              <Button
                variant="outline"
                size="sm"
                className="bg-blush-200 border-blush-300 text-gray-700 hover:bg-blush-300"
              >
                <Filter className="w-4 h-4 mr-1" />
                Filter
              </Button>
            </div>

            <div className="border border-blush-200 rounded-lg overflow-hidden">
              <div className="bg-blush-50 px-4 py-2 grid grid-cols-4 gap-4 text-sm font-medium text-gray-700">
                <span>Name</span>
                <span>Family</span>
                <span>RSVP</span>
                <span>Dietary</span>
              </div>
              
              {guests.slice(0, 10).map((guest: Guest) => (
                <div
                  key={guest.id}
                  className="px-4 py-3 border-b border-blush-200 grid grid-cols-4 gap-4 text-sm"
                >
                  <span className="text-gray-800">{guest.name}</span>
                  <span className="text-gray-600">+{(guest.familySize || 1) - 1}</span>
                  {getStatusBadge(guest.rsvpStatus || "pending")}
                  <span className="text-gray-600">{guest.dietaryPreferences || "N/A"}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 text-center">
              <Button variant="ghost" className="text-sm text-gray-600 hover:text-gray-800">
                View all {guests.length} guests →
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-blush-200">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateEventMutation.isPending}
            className="bg-rose-200 text-gray-800 hover:bg-rose-300"
          >
            {updateEventMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
