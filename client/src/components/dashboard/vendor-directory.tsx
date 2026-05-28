import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Phone, Mail, Paperclip, CheckCircle, Clock } from "lucide-react";
import type { Wedding, Vendor } from "@shared/schema";

interface VendorDirectoryProps {
  wedding: Wedding;
  onAddVendor: () => void;
}

export default function VendorDirectory({ wedding, onAddVendor }: VendorDirectoryProps) {
  const { data: vendors = [] } = useQuery<Vendor[]>({
    queryKey: [`/api/weddings/${wedding.id}/vendors`],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
            Confirmed
          </span>
        );
      case "pending":
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
            Pending
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
            {status}
          </span>
        );
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <Card className="border-blush-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-serif font-semibold text-gray-800">
            Vendor Directory
          </CardTitle>
          <Button
            onClick={onAddVendor}
            className="bg-gold-100 text-gray-700 hover:bg-gold-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Vendor
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Vendor Categories */}
        <div className="space-y-4">
          {vendors.length > 0 ? (
            vendors.slice(0, 3).map((vendor: Vendor) => (
              <div key={vendor.id} className="border border-blush-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-800 capitalize">
                    {vendor.category}
                  </h4>
                  {getStatusBadge(vendor.status || "pending")}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{vendor.name}</span>
                    <div className="flex items-center space-x-2">
                      <Paperclip className="w-4 h-4 text-gray-400" />
                      {getStatusIcon(vendor.status || "pending")}
                    </div>
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    {vendor.phone ? (
                      <>
                        <Phone className="w-3 h-3 mr-2" />
                        <span>{vendor.phone}</span>
                      </>
                    ) : vendor.email ? (
                      <>
                        <Mail className="w-3 h-3 mr-2" />
                        <span>{vendor.email}</span>
                      </>
                    ) : (
                      <span>No contact info</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No vendors added yet</p>
              <p className="text-sm">Click "Add Vendor" to get started</p>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
        >
          View All Vendors →
        </Button>
      </CardContent>
    </Card>
  );
}
