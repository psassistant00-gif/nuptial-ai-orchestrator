import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, DollarSign, TrendingUp, AlertCircle } from "lucide-react";
import type { Wedding } from "@shared/schema";

interface BudgetTrackerProps {
  wedding: Wedding;
  onAddBudgetItem: () => void;
}

export default function BudgetTracker({ wedding, onAddBudgetItem }: BudgetTrackerProps) {
  const { data: budgetItems = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/budget`],
  }) as { data: any[] };

  const totalEstimated = (budgetItems as any[]).reduce((sum: number, item: any) => sum + (item.estimatedCost || 0), 0);
  const totalActual = (budgetItems as any[]).reduce((sum: number, item: any) => sum + (item.actualCost || 0), 0);
  const totalPaid = (budgetItems as any[]).reduce((sum: number, item: any) => sum + (item.paidAmount || 0), 0);
  const remainingToPay = totalActual - totalPaid;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "text-green-600 bg-green-100";
      case "partial": return "text-yellow-600 bg-yellow-100";
      case "pending": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { 
      style: 'currency', 
      currency: 'INR',
      maximumFractionDigits: 0 
    }).format(amount);
  };

  return (
    <Card className="border-blush-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-serif font-semibold text-gray-800">
            Budget Tracker
          </CardTitle>
          <Button
            onClick={onAddBudgetItem}
            className="bg-gold-100 text-gray-700 hover:bg-gold-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Budget Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Estimated</span>
            </div>
            <p className="text-lg font-bold text-blue-900">{formatCurrency(totalEstimated)}</p>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">Actual</span>
            </div>
            <p className="text-lg font-bold text-green-900">{formatCurrency(totalActual)}</p>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-800">Paid</span>
            </div>
            <p className="text-lg font-bold text-purple-900">{formatCurrency(totalPaid)}</p>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-800">Remaining</span>
            </div>
            <p className="text-lg font-bold text-orange-900">{formatCurrency(remainingToPay)}</p>
          </div>
        </div>

        {/* Budget Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Payment Progress</span>
            <span className="text-sm text-gray-600">
              {totalActual > 0 ? Math.round((totalPaid / totalActual) * 100) : 0}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-green-500 h-3 rounded-full transition-all duration-300" 
              style={{ width: `${totalActual > 0 ? (totalPaid / totalActual) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Budget Items */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-700">Recent Items</h4>
          {(budgetItems as any[]).length > 0 ? (
            (budgetItems as any[]).slice(0, 4).map((item: any) => (
              <div key={item.id} className="border border-blush-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h5 className="font-medium text-gray-800 capitalize">{item.category}</h5>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Estimated:</span>
                    <p className="font-medium">{formatCurrency(item.estimatedCost)}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Actual:</span>
                    <p className="font-medium">{item.actualCost ? formatCurrency(item.actualCost) : "TBD"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Paid:</span>
                    <p className="font-medium">{formatCurrency(item.paidAmount)}</p>
                  </div>
                </div>
                
                {item.actualCost && item.paidAmount < item.actualCost && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-500">Payment Progress</span>
                      <span className="text-xs text-gray-600">
                        {Math.round((item.paidAmount / item.actualCost) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${(item.paidAmount / item.actualCost) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No budget items added yet</p>
              <p className="text-sm">Click "Add Item" to start tracking your budget</p>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
        >
          View Full Budget Report →
        </Button>
      </CardContent>
    </Card>
  );
}