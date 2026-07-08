import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, DollarSign, TrendingUp, AlertCircle, Trash2, Edit2, CreditCard, X, Check } from "lucide-react";
import type { Wedding } from "@shared/schema";

interface Payment {
  id: number;
  weddingId: number;
  vendorId: number | null;
  budgetItemId: number | null;
  amount: number;
  paymentDate: string;
  paymentMethod: string | null;
  transactionId: string | null;
  notes: string | null;
  createdAt: string;
}

const emptyPaymentForm = { amount: "", paymentDate: "", paymentMethod: "", notes: "" };
type PaymentForm = typeof emptyPaymentForm;

interface BudgetTrackerProps {
  wedding: Wedding;
}

export default function BudgetTracker({ wedding }: BudgetTrackerProps) {
  const { data: budgetItems = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/budget`],
  }) as { data: any[] };

  const totalEstimated = (budgetItems as any[]).reduce((sum: number, item: any) => sum + (item.estimatedCost || 0), 0);
  const totalActual = (budgetItems as any[]).reduce((sum: number, item: any) => sum + (item.actualCost || 0), 0);
  const totalPaid = (budgetItems as any[]).reduce((sum: number, item: any) => sum + (item.paidAmount || 0), 0);
  const remainingToPay = totalActual - totalPaid;
  const [showForm, setShowForm] = useState(false);
  const [newItem, setNewItem] = useState({ category: "", description: "", estimatedCost: "", actualCost: "", notes: "" });
  const queryClient = useQueryClient();

  // ── Payments state ──────────────────────────────────────────────────────────
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentForm, setPaymentForm] = useState<PaymentForm>(emptyPaymentForm);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const { data: payments = [] } = useQuery<Payment[]>({
    queryKey: [`/api/weddings/${wedding.id}/payments`],
    queryFn: () => apiRequest(`/api/weddings/${wedding.id}/payments`),
  });

  const createPaymentMutation = useMutation({
    mutationFn: (form: PaymentForm) =>
      apiRequest(`/api/weddings/${wedding.id}/payments`, {
        method: "POST",
        body: {
          amount: Number(form.amount),
          paymentDate: form.paymentDate,
          paymentMethod: form.paymentMethod || null,
          notes: form.notes || null,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/weddings/${wedding.id}/payments`] });
      setPaymentForm(emptyPaymentForm);
      setShowPaymentForm(false);
    },
  });

  const updatePaymentMutation = useMutation({
    mutationFn: ({ id, form }: { id: number; form: PaymentForm }) =>
      apiRequest(`/api/payments/${id}`, {
        method: "PATCH",
        body: {
          amount: Number(form.amount),
          paymentDate: form.paymentDate,
          paymentMethod: form.paymentMethod || null,
          notes: form.notes || null,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/weddings/${wedding.id}/payments`] });
      setEditingPayment(null);
      setPaymentForm(emptyPaymentForm);
    },
  });

  const deletePaymentMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/payments/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/weddings/${wedding.id}/payments`] });
    },
  });

  const createBudgetItemMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/api/weddings/${wedding.id}/budget`, {
        method: "POST",
        body: {
          category: newItem.category.trim(),
          description: newItem.description.trim(),
          estimatedCost: newItem.estimatedCost ? Number(newItem.estimatedCost) : undefined,
          actualCost: newItem.actualCost ? Number(newItem.actualCost) : undefined,
          notes: newItem.notes.trim() || undefined,
          status: "pending",
          paidAmount: 0,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/weddings/${wedding.id}/budget`] });
      setNewItem({ category: "", description: "", estimatedCost: "", actualCost: "", notes: "" });
      setShowForm(false);
    },
  });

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
            onClick={() => setShowForm(true)}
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

        {showForm ? (
          <div className="space-y-4 border border-blush-200 rounded-xl p-4 bg-white shadow-sm mb-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="budget-category">Category</Label>
                <Input
                  id="budget-category"
                  value={newItem.category}
                  onChange={(event) => setNewItem((prev) => ({ ...prev, category: event.target.value }))}
                  placeholder="e.g. Decor"
                />
              </div>
              <div>
                <Label htmlFor="budget-description">Description</Label>
                <Input
                  id="budget-description"
                  value={newItem.description}
                  onChange={(event) => setNewItem((prev) => ({ ...prev, description: event.target.value }))}
                  placeholder="e.g. Stage lighting"
                />
              </div>
              <div>
                <Label htmlFor="budget-estimated">Estimated Cost</Label>
                <Input
                  id="budget-estimated"
                  type="number"
                  value={newItem.estimatedCost}
                  onChange={(event) => setNewItem((prev) => ({ ...prev, estimatedCost: event.target.value }))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="budget-actual">Actual Cost</Label>
                <Input
                  id="budget-actual"
                  type="number"
                  value={newItem.actualCost}
                  onChange={(event) => setNewItem((prev) => ({ ...prev, actualCost: event.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="budget-notes">Notes</Label>
              <Textarea
                id="budget-notes"
                value={newItem.notes}
                onChange={(event) => setNewItem((prev) => ({ ...prev, notes: event.target.value }))}
                placeholder="Additional details"
                rows={3}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={() => createBudgetItemMutation.mutate()}
                disabled={createBudgetItemMutation.isPending || !newItem.category.trim()}
              >
                {createBudgetItemMutation.isPending ? "Saving..." : "Save Budget Item"}
              </Button>
              <Button variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            className="w-full mt-4 text-sm"
            onClick={() => setShowForm(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Budget Item
          </Button>
        )}

        <Button
          variant="ghost"
          className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
        >
          View Full Budget Report →
        </Button>

        {/* ── Payments ── */}
        <div className="mt-8 border-t border-blush-200 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-700 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-purple-600" />
              Payment Records
              <Badge variant="outline" className="ml-1">{payments.length}</Badge>
            </h4>
            {!showPaymentForm && !editingPayment && (
              <Button size="sm" variant="outline" onClick={() => setShowPaymentForm(true)}>
                <Plus className="w-3 h-3 mr-1" /> Add Payment
              </Button>
            )}
          </div>

          {(showPaymentForm || editingPayment) && (
            <div className="border border-blush-200 rounded-xl p-4 bg-white shadow-sm mb-4 space-y-3">
              <p className="text-sm font-medium text-gray-700">{editingPayment ? "Edit Payment" : "New Payment"}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="pay-amount">Amount (₹) *</Label>
                  <Input
                    id="pay-amount"
                    type="number"
                    placeholder="0"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm((f) => ({ ...f, amount: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="pay-date">Payment Date *</Label>
                  <Input
                    id="pay-date"
                    type="date"
                    value={paymentForm.paymentDate}
                    onChange={(e) => setPaymentForm((f) => ({ ...f, paymentDate: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select value={paymentForm.paymentMethod} onValueChange={(v) => setPaymentForm((f) => ({ ...f, paymentMethod: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="transfer">Bank Transfer</SelectItem>
                    <SelectItem value="check">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="pay-notes">Notes</Label>
                <Textarea
                  id="pay-notes"
                  rows={2}
                  placeholder="Reference, vendor name, etc."
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm((f) => ({ ...f, notes: e.target.value }))}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={!paymentForm.amount || !paymentForm.paymentDate || createPaymentMutation.isPending || updatePaymentMutation.isPending}
                  onClick={() => {
                    if (editingPayment) {
                      updatePaymentMutation.mutate({ id: editingPayment.id, form: paymentForm });
                    } else {
                      createPaymentMutation.mutate(paymentForm);
                    }
                  }}
                >
                  <Check className="w-3 h-3 mr-1" />
                  {editingPayment ? "Update" : "Save"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowPaymentForm(false);
                    setEditingPayment(null);
                    setPaymentForm(emptyPaymentForm);
                  }}
                >
                  <X className="w-3 h-3 mr-1" /> Cancel
                </Button>
              </div>
            </div>
          )}

          {payments.length === 0 && !showPaymentForm ? (
            <p className="text-sm text-gray-500 text-center py-4">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {payments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between border border-blush-200 rounded-lg p-3">
                  <div>
                    <p className="font-medium text-gray-800">{formatCurrency(payment.amount)}</p>
                    <p className="text-xs text-gray-500">
                      {payment.paymentDate}
                      {payment.paymentMethod && ` · ${payment.paymentMethod}`}
                      {payment.notes && ` · ${payment.notes}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0"
                      onClick={() => {
                        setEditingPayment(payment);
                        setPaymentForm({
                          amount: String(payment.amount),
                          paymentDate: payment.paymentDate,
                          paymentMethod: payment.paymentMethod || "",
                          notes: payment.notes || "",
                        });
                        setShowPaymentForm(false);
                      }}
                    >
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                      disabled={deletePaymentMutation.isPending}
                      onClick={() => deletePaymentMutation.mutate(payment.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}