import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Calendar, Handshake, CheckSquare } from "lucide-react";
import type { Event, Guest, Task, Vendor, Wedding } from "@shared/schema";

interface WeddingOverviewCardsProps {
  wedding: Wedding;
}

export default function WeddingOverviewCards({ wedding }: WeddingOverviewCardsProps) {
  const { data: guests = [] } = useQuery<Guest[]>({
    queryKey: [`/api/weddings/${wedding.id}/guests`],
  });

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: [`/api/weddings/${wedding.id}/events`],
  });

  const { data: vendors = [] } = useQuery<Vendor[]>({
    queryKey: [`/api/weddings/${wedding.id}/vendors`],
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: [`/api/weddings/${wedding.id}/tasks`],
  });

  const confirmedGuests = guests.filter((guest) => guest.rsvpStatus === "confirmed").length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const confirmedVendors = vendors.filter((vendor) => vendor.status === "confirmed").length;

  const overviewCards = [
    {
      title: "Total Guests",
      value: wedding.totalGuests,
      icon: Users,
      bgColor: "bg-blush-100",
      subtitle: `${confirmedGuests} confirmed today`,
      subtitleColor: "text-green-600",
    },
    {
      title: "Events",
      value: events.length,
      icon: Calendar,
      bgColor: "bg-gold-50",
      iconColor: "text-gold-300",
      subtitle: "Across 2 days",
      subtitleColor: "text-gray-600",
    },
    {
      title: "Vendors",
      value: vendors.length,
      icon: Handshake,
      bgColor: "bg-rose-100",
      iconColor: "text-rose-300",
      subtitle: `${confirmedVendors} confirmed`,
      subtitleColor: "text-green-600",
    },
    {
      title: "Tasks",
      value: `${completedTasks}/${tasks.length}`,
      icon: CheckSquare,
      bgColor: "bg-green-50",
      iconColor: "text-green-500",
      subtitle: `${tasks.length - completedTasks} pending`,
      subtitleColor: "text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {overviewCards.map((card) => (
        <Card key={card.title} className="border-blush-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.title}</p>
                <p className="text-2xl font-bold text-gray-800">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                <card.icon className={`w-6 h-6 ${card.iconColor || "text-gray-600"}`} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className={card.subtitleColor}>{card.subtitle}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
