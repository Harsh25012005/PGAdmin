import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  IndianRupee,
  Filter,
  Plus,
  CheckCircle,
  Calendar,
  User,
  Home,
  Clock,
  AlertCircle,
  Search,
  CreditCard,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Ghost,
  X,
} from "lucide-react";

const Rent = () => {
  // State management
  const [tenants, setTenants] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [filteredTenants, setFilteredTenants] = useState<any[]>([]);

  // Filter states
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    paymentStatus: "all",
    tenantStatus: "all",
    paymentMethod: "all",
    dateFilter: "all",
    customDateFrom: "",
    customDateTo: "",
  });
  const [displayedTenants, setDisplayedTenants] = useState<any[]>([]);

  // Dialog states
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    rent: "",
    payment_status: "Due",
    payment_mode: "cash",
  });

  // When opening edit dialog, initialize form with tenant's latest payment_mode
  useEffect(() => {
    if (isEditDialogOpen && editingTenant) {
      setEditFormData({
        rent: editingTenant.rent?.toString() || "",
        payment_status: editingTenant.payment_status || "Due",
        payment_mode: editingTenant.payment_mode || "cash",
      });
    }
  }, [isEditDialogOpen, editingTenant]);

  // Transaction form data (only editable fields)
  const [transactionForm, setTransactionForm] = useState({
    paymentDate: new Date().toISOString().split("T")[0],
    status: "paid",
    paymentMethod: "cash",
    amount: '',
  });

  // Toast state
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Hide toast after 3 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Fetch tenants from Supabase
  // Ref to allow handleAddTransaction to call fetchTenants
  const fetchTenantsRef = React.useRef<null | (() => void)>(null);

  useEffect(() => {
    const fetchTenants = async () => {
      const { data, error } = await supabase
        .from("tenants")
        .select("*, rooms(number, type)")
        .order("name");

      if (!error && data) {
        // Fetch latest payment_mode for each tenant from payment_transactions
        const tenantIds = data.map((t: any) => t.id);
        if (tenantIds.length > 0) {
          const { data: transactions, error: txError } = await supabase
            .from("payment_transactions")
            .select("tenant_id, payment_mode, payment_date")
            .in("tenant_id", tenantIds);

          // Map tenant_id to latest payment_mode
          const latestPaymentModes: Record<number, string> = {};
          if (!txError && transactions) {
            const latestStatuses: Record<number, string> = {};
            transactions.forEach((tx: any) => {
              const tid = tx.tenant_id;
              if (!latestPaymentModes[tid] || new Date(tx.payment_date) > new Date(latestPaymentModes[tid + '_date'])) {
                latestPaymentModes[tid] = tx.payment_mode;
                latestPaymentModes[tid + '_date'] = tx.payment_date;
                latestStatuses[tid] = tx.status;
              }
            });
          }

          // Keep only tenants that still have at least one payment transaction
          const tenantIdsWithTx = new Set(transactions.map((tx: any) => tx.tenant_id));

          const tenantsWithPaymentMode = data
            .filter((tenant: any) => tenantIdsWithTx.has(tenant.id))
            .map((tenant: any) => ({
              ...tenant,
              payment_mode: latestPaymentModes[tenant.id] || tenant.payment_mode || null,
            }));
          setTenants(tenantsWithPaymentMode);
          setFilteredTenants(tenantsWithPaymentMode);
        } else {
          setTenants(data);
          setFilteredTenants(data);
        }
      }
    };
    fetchTenants();
    fetchTenantsRef.current = fetchTenants;
  }, []);

  // Filter tenants based on search
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredTenants(tenants);
    } else {
      const filtered = tenants.filter(
        (tenant) =>
          tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tenant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tenant.phone.includes(searchTerm) ||
          (tenant.rooms?.number || "").toString().includes(searchTerm)
      );
      setFilteredTenants(filtered);
    }
  }, [searchTerm, tenants]);

  // Apply filters to tenants
  useEffect(() => {
    let filtered = tenants;

    // Apply payment status filter
    if (filters.paymentStatus !== "all") {
      filtered = filtered.filter(
        (tenant) => tenant.payment_status === filters.paymentStatus
      );
    }

    // Apply tenant status filter
    if (filters.tenantStatus !== "all") {
      filtered = filtered.filter(
        (tenant) => tenant.status === filters.tenantStatus
      );
    }

    // Apply payment method filter
    if (filters.paymentMethod !== "all") {
      filtered = filtered.filter(
        (tenant) => (tenant.payment_method || "cash") === filters.paymentMethod
      );
    }

    // Apply date filter
    if (filters.dateFilter !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      filtered = filtered.filter((tenant) => {
        const joinDate = new Date(tenant.join_date || tenant.joinDate);
        const tenantDate = new Date(
          joinDate.getFullYear(),
          joinDate.getMonth(),
          joinDate.getDate()
        );

        switch (filters.dateFilter) {
          case "today":
            return tenantDate.getTime() === today.getTime();
          case "this_week":
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay());
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            return tenantDate >= weekStart && tenantDate <= weekEnd;
          case "this_month":
            return (
              tenantDate.getMonth() === today.getMonth() &&
              tenantDate.getFullYear() === today.getFullYear()
            );
          case "last_month":
            const lastMonth = new Date(
              today.getFullYear(),
              today.getMonth() - 1,
              1
            );
            const lastMonthEnd = new Date(
              today.getFullYear(),
              today.getMonth(),
              0
            );
            return tenantDate >= lastMonth && tenantDate <= lastMonthEnd;
          case "custom":
            if (filters.customDateFrom && filters.customDateTo) {
              const fromDate = new Date(filters.customDateFrom);
              const toDate = new Date(filters.customDateTo);
              return tenantDate >= fromDate && tenantDate <= toDate;
            }
            return true;
          default:
            return true;
        }
      });
    }

    setDisplayedTenants(filtered);
  }, [tenants, filters]);

  const clearFilters = () => {
    setFilters({
      paymentStatus: "all",
      tenantStatus: "all",
      paymentMethod: "all",
      dateFilter: "all",
      customDateFrom: "",
      customDateTo: "",
    });
  };

  const hasActiveFilters =
    filters.paymentStatus !== "all" ||
    filters.tenantStatus !== "all" ||
    filters.paymentMethod !== "all" ||
    filters.dateFilter !== "all";

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "success";
      case "Due":
        return "destructive";
      case "Partial":
        return "warning";
      default:
        return "secondary";
    }
  };

  const handleSelectTenant = (tenant: any) => {
    setSelectedTenant(tenant);
    setTransactionForm({
      paymentDate: new Date().toISOString().split("T")[0],
      status: "paid",
      paymentMethod: "cash",
      amount: tenant.rent,
    });
  };


  const handleAddTransaction = async () => {
    if (!selectedTenant) {
      setToast({ message: "Please select a tenant", type: "error" });
      return;
    }
    // Validate amount
    const amountNum = Number(transactionForm.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setToast({ message: "Please enter a valid amount", type: "error" });
      return;
    }
    if (!transactionForm.paymentMethod) {
      setToast({ message: "Please select a payment mode", type: "error" });
      return;
    }
    if (!transactionForm.status) {
      setToast({ message: "Please select a payment status", type: "error" });
      return;
    }
    try {
      // Insert new payment transaction
      const { error: insertError } = await supabase
        .from("payment_transactions")
        .insert([
          {
            tenant_id: selectedTenant.id,
            payment_date: transactionForm.paymentDate,
            payment_mode: transactionForm.paymentMethod,
            amount: amountNum,
            status: transactionForm.status,
          },
        ]);
      if (insertError) {
        setToast({ message: "Failed to add transaction", type: "error" });
        return;
      }
      // Update tenant payment status in Supabase
      const { error } = await supabase
        .from("tenants")
        .update({
          payment_status: transactionForm.status,
        })
        .eq("id", selectedTenant.id);
      if (!error) {
        setToast({
          message: "Transaction added successfully",
          type: "success",
        });
        setIsAddTransactionOpen(false);
        setSelectedTenant(null);
        setSearchTerm("");
        // Refresh tenants to reflect new payment mode
        if (fetchTenantsRef.current) fetchTenantsRef.current();
      } else {
        setToast({ message: "Failed to update tenant status", type: "error" });
      }
    } catch (error) {
      setToast({ message: "Error adding transaction", type: "error" });
    }
  };

  const handleViewTenant = (tenant: any) => {
    setSelectedTenant(tenant);
    setIsViewDialogOpen(true);
  };

  const handleEditTenant = (tenant: any) => {
    setEditingTenant(tenant);
    setEditFormData({
      rent: tenant.rent.toString(),
      payment_status: tenant.payment_status,
      payment_mode: tenant.payment_mode || "cash",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateTenant = async () => {
    if (!editingTenant) {
      setToast({ message: "No tenant selected for editing", type: "error" });
      return;
    }

    try {
      const { data, error } = await supabase
        .from("tenants")
        .update({
          rent: parseInt(editFormData.rent),
          payment_status: editFormData.payment_status,
          payment_mode: editFormData.payment_mode,
        })
        .eq("id", editingTenant.id)
        .select("*, rooms(number, type), payment_mode");

      if (!error && data) {
        setTenants((prev) =>
          prev.map((t) => (t.id === editingTenant.id ? data[0] : t))
        );
        setIsEditDialogOpen(false);
        setEditingTenant(null);
        setToast({ message: "Tenant updated successfully", type: "success" });
      } else {
        setToast({ message: "Failed to update tenant", type: "error" });
      }
    } catch (error) {
      setToast({ message: "Error updating tenant", type: "error" });
    }
  };

  const handleDeleteTenant = async (tenantId: number) => {
    try {
      // Only delete payment_transactions for this tenant
      const { error, count } = await supabase
        .from("payment_transactions")
        .delete({ count: "exact" })
        .eq("tenant_id", tenantId);

      if (!error) {
        if (count && count > 0) {
          // Remove tenant from local state lists so row disappears
          setTenants((prev) => prev.filter((t) => t.id !== tenantId));
          setFilteredTenants((prev) => prev.filter((t) => t.id !== tenantId));
          setDisplayedTenants((prev) => prev.filter((t) => t.id !== tenantId));
          setToast({ message: `Deleted ${count} payment records and removed tenant row`, type: "success" });
        } else {
          setToast({ message: "No payment records found for tenant", type: "error" });
        }
      } else {
        setToast({ message: "Failed to delete payments for tenant", type: "error" });
      }
    } catch (error) {
      setToast({ message: "Error deleting payments for tenant", type: "error" });
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg text-sm font-medium animate-fade-in
            ${
              toast.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          style={{ minWidth: 280 }}
        >
          {toast.type === "success" ? (
            <svg
              className="h-5 w-5 text-green-500 inline mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5 text-red-500 inline mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Rent Management</h1>
          <p className="text-muted-foreground">
            Track rent collection and payments
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className={
                  hasActiveFilters ? "bg-primary/10 border-primary" : ""
                }
              >
                <Filter className="h-4 w-4 mr-2" />
                Filter
                {hasActiveFilters && (
                  <Badge
                    variant="secondary"
                    className="ml-2 h-5 w-5 p-0 text-xs"
                  >
                    {Object.values(filters).filter((v) => v !== "all").length}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filter Tenants
                </DialogTitle>
                <DialogDescription>
                  Filter tenants by payment status, tenant status, and payment
                  method
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentStatusFilter">Payment Status</Label>
                  <Select
                    value={filters.paymentStatus}
                    onValueChange={(value) =>
                      setFilters({ ...filters, paymentStatus: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All payment statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payment Statuses</SelectItem>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Due">Due</SelectItem>
                      <SelectItem value="Partial">Partial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tenantStatusFilter">Tenant Status</Label>
                  <Select
                    value={filters.tenantStatus}
                    onValueChange={(value) =>
                      setFilters({ ...filters, tenantStatus: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All tenant statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tenant Statuses</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Notice Period">
                        Notice Period
                      </SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentMethodFilter">Payment Method</Label>
                  <Select
                    value={filters.paymentMethod}
                    onValueChange={(value) =>
                      setFilters({ ...filters, paymentMethod: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All payment methods" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payment Methods</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="bank_transfer">
                        Bank Transfer
                      </SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateFilter">Join Date Filter</Label>
                  <Select
                    value={filters.dateFilter}
                    onValueChange={(value) =>
                      setFilters({ ...filters, dateFilter: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All dates" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Dates</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="this_week">This Week</SelectItem>
                      <SelectItem value="this_month">This Month</SelectItem>
                      <SelectItem value="last_month">Last Month</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {filters.dateFilter === "custom" && (
                  <div className="space-y-2">
                    <Label>Custom Date Range</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label
                          htmlFor="customDateFrom"
                          className="text-xs text-muted-foreground"
                        >
                          From
                        </Label>
                        <Input
                          id="customDateFrom"
                          type="date"
                          value={filters.customDateFrom}
                          onChange={(e) =>
                            setFilters({
                              ...filters,
                              customDateFrom: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor="customDateTo"
                          className="text-xs text-muted-foreground"
                        >
                          To
                        </Label>
                        <Input
                          id="customDateTo"
                          type="date"
                          value={filters.customDateTo}
                          onChange={(e) =>
                            setFilters({
                              ...filters,
                              customDateTo: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Clear Filters
                </Button>
                <Button onClick={() => setIsFilterOpen(false)}>
                  Apply Filters
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            open={isAddTransactionOpen}
            onOpenChange={setIsAddTransactionOpen}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Add Payment Transaction
                </DialogTitle>
                <DialogDescription>
                  Search and select a tenant to record payment transaction
                </DialogDescription>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto space-y-6">
                {/* Search Section - Hide when tenant is selected */}
                {!selectedTenant && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="search">Search Tenant</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="search"
                          placeholder="Search by name, email, phone, or room number..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    {/* Empty State */}
                    {!searchTerm && (
                      <div className="text-center py-12">
                        <Ghost className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-muted-foreground mb-2">
                          Search for a tenant
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Start typing to find and select a tenant for payment
                          transaction
                        </p>
                      </div>
                    )}

                    {/* Search Results */}
                    {searchTerm && filteredTenants.length > 0 && (
                      <div className="border rounded-lg max-h-64 overflow-y-auto">
                        <div className="p-2 bg-muted/30 text-sm font-medium">
                          Search Results ({filteredTenants.length})
                        </div>
                        {filteredTenants.slice(0, 5).map((tenant) => (
                          <div
                            key={tenant.id}
                            className={`p-3 hover:bg-muted/50 cursor-pointer border-b last:border-b-0 transition-colors ${
                              selectedTenant?.id === tenant.id
                                ? "bg-primary/10 border-primary/20"
                                : ""
                            }`}
                            onClick={() => handleSelectTenant(tenant)}
                          >
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={tenant.avatar} />
                                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                  {tenant.name
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <p className="font-medium text-sm">
                                  {tenant.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {tenant.email}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Room {tenant.rooms?.number} • ₹
                                  {tenant.rent?.toLocaleString()}
                                </p>
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {tenant.payment_status || "Due"}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {searchTerm && filteredTenants.length === 0 && (
                      <div className="text-center py-8">
                        <Ghost className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">
                          No tenants found matching your search
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Selected Tenant Details */}
                {selectedTenant && (
                  <div className="space-y-4">
                    <div className="bg-muted/30 rounded-lg p-4">
                      <h4 className="font-semibold mb-3">Selected Tenant</h4>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={selectedTenant.avatar} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {selectedTenant.name
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold">
                            {selectedTenant.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {selectedTenant.email}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {selectedTenant.phone}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            Room {selectedTenant.rooms?.number}
                          </p>
                          <p className="font-semibold">
                            ₹{selectedTenant.rent?.toLocaleString()}
                          </p>
                          <Badge
                            variant={getStatusColor(
                              selectedTenant.payment_status
                            )}
                            className="text-xs"
                          >
                            {selectedTenant.payment_status || "Due"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Transaction Form - Only Editable Fields */}
                    <div className="space-y-4">
                      <h4 className="font-semibold">Payment Details</h4>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="paymentDate">Payment Date</Label>
                          <Input
                            id="paymentDate"
                            type="date"
                            value={transactionForm.paymentDate}
                            onChange={(e) =>
                              setTransactionForm({
                                ...transactionForm,
                                paymentDate: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="status">Payment Status</Label>
                          <Select
                            value={transactionForm.status}
                            onValueChange={(value) =>
                              setTransactionForm({
                                ...transactionForm,
                                status: value,
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Paid">Paid</SelectItem>
                              <SelectItem value="Due">Due</SelectItem>
                              <SelectItem value="Partial">Partial</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="amount">Amount</Label>
                          <Input
                            id="amount"
                            type="number"
                            value={transactionForm.amount}
                            min={0}
                            onChange={(e) =>
                              setTransactionForm({
                                ...transactionForm,
                                amount: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="paymentMethod">Payment Method</Label>
                        <Select
                          value={transactionForm.paymentMethod}
                          onValueChange={(value) =>
                            setTransactionForm({
                              ...transactionForm,
                              paymentMethod: value,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="upi">UPI</SelectItem>
                            <SelectItem value="bank_transfer">
                              Bank Transfer
                            </SelectItem>
                            <SelectItem value="card">Card</SelectItem>
                            <SelectItem value="cheque">Cheque</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Read-only Information */}
                      <div className="bg-muted/20 rounded-lg p-3">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">
                              Amount:
                            </span>
                            <span className="font-semibold ml-2">
                              ₹{selectedTenant.rent?.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Room:</span>
                            <span className="font-semibold ml-2">
                              {selectedTenant.rooms?.number}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddTransactionOpen(false);
                    setSelectedTenant(null);
                    setSearchTerm("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddTransaction}
                  disabled={!selectedTenant}
                >
                  Add Transaction
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-success" />
              <div>
                <div className="text-2xl font-bold">
                  ₹
                  {displayedTenants
                    .filter((t) => t.payment_status === "Paid")
                    .reduce((sum, t) => sum + (t.rent || 0), 0)
                    .toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Total Collected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-warning">
              ₹
              {displayedTenants
                .filter((t) => t.payment_status === "Due")
                .reduce((sum, t) => sum + (t.rent || 0), 0)
                .toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-destructive">
              {
                displayedTenants.filter((t) => t.payment_status === "Due")
                  .length
              }
            </div>
            <p className="text-sm text-muted-foreground">Overdue</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {displayedTenants.length > 0
                ? Math.round(
                    (displayedTenants.filter((t) => t.payment_status === "Paid")
                      .length /
                      displayedTenants.length) *
                      100
                  )
                : 0}
              %
            </div>
            <p className="text-sm text-muted-foreground">Collection Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Tenants Table */}
      <Card className="border bg-card">
        <CardHeader className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-primary" />
                Tenant Payment Status
              </CardTitle>
              <CardDescription className="mt-1">
                Current payment status for all tenants
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              {tenants.length} Tenants
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b bg-muted/30">
                  <TableHead className="font-semibold text-foreground">
                    Tenant Details
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Room & Contact
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Rent Amount
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Join Date
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Payment Status
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Payment Mode
                  </TableHead>
                  <TableHead className="font-semibold text-foreground text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedTenants.map((tenant) => (
                  <TableRow
                    key={tenant.id}
                    className="hover:bg-muted/20 transition-colors border-b last:border-b-0"
                  >
                    {/* Tenant Details */}
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                          <AvatarImage src={tenant.avatar} alt={tenant.name} />
                          <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                            {tenant.name
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                          <p className="font-semibold text-foreground leading-none">
                            {tenant.name}
                          </p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {tenant.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Room & Contact */}
                    <TableCell className="py-4">
                      <div className="space-y-1">
                        <p className="font-medium text-foreground flex items-center gap-1">
                          <Home className="h-3 w-3" />
                          Room {tenant.rooms?.number}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tenant.phone}
                        </p>
                      </div>
                    </TableCell>

                    {/* Rent Amount */}
                    <TableCell className="py-4">
                      <div className="flex items-center gap-1">
                        <IndianRupee className="h-4 w-4 text-muted-foreground" />
                        <span className="font-bold text-lg text-foreground">
                          {tenant.rent?.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Monthly rent
                      </p>
                    </TableCell>

                    {/* Join Date */}
                    <TableCell className="py-4">
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span className="font-medium text-foreground">
                          {new Date(
                            tenant.join_date || tenant.joinDate
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    </TableCell>

                    {/* Payment Status */}
                    <TableCell className="py-4">
                      <div className="flex flex-col gap-2">
                        <Badge
                          variant={getStatusColor(tenant.payment_status)}
                          className="w-fit capitalize font-medium"
                        >
                          {tenant.payment_status === "Paid" && (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          )}
                          {tenant.payment_status === "Due" && (
                            <AlertCircle className="h-3 w-3 mr-1" />
                          )}
                          {tenant.payment_status === "Partial" && (
                            <Clock className="h-3 w-3 mr-1" />
                          )}
                          {tenant.payment_status || "Due"}
                        </Badge>
                      </div>
                    </TableCell>

                    {/* Payment Mode */}
                    <TableCell className="py-4">
                      <Badge variant="secondary" className="capitalize">
                        {tenant.payment_mode ? tenant.payment_mode.replace(/_/g, " ") : "-"}
                      </Badge>
                    </TableCell>
                    {/* Actions */}
                    <TableCell className="py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-muted/50"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem
                            className="flex items-center gap-2 cursor-pointer"
                            onClick={() => handleViewTenant(tenant)}
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex items-center gap-2 cursor-pointer"
                            onClick={() => handleEditTenant(tenant)}
                          >
                            <Edit className="h-4 w-4" />
                            Edit Tenant
                          </DropdownMenuItem>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem
                                className="flex items-center gap-2 text-destructive cursor-pointer"
                                onSelect={(e) => e.preventDefault()}
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete Tenant
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Tenant
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {tenant.name}?
                                  This action cannot be undone and will
                                  permanently remove the tenant and all
                                  associated data.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteTenant(tenant.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete Tenant
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Table Footer */}
          <div className="border-t bg-muted/20 px-6 py-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="text-muted-foreground">
                  {hasActiveFilters ? "Filtered: " : "Total: "}
                  {displayedTenants.length} tenants
                  {hasActiveFilters && (
                    <span className="ml-1 text-xs">
                      (of {tenants.length} total)
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-success"></div>
                    <span className="text-muted-foreground">
                      {
                        displayedTenants.filter(
                          (t) => t.payment_status === "Paid"
                        ).length
                      }{" "}
                      Paid
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-destructive"></div>
                    <span className="text-muted-foreground">
                      {
                        displayedTenants.filter(
                          (t) => t.payment_status === "Due"
                        ).length
                      }{" "}
                      Due
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-warning"></div>
                    <span className="text-muted-foreground">
                      {
                        displayedTenants.filter(
                          (t) => t.payment_status === "Partial"
                        ).length
                      }{" "}
                      Partial
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-muted-foreground">
                Collection Rate:{" "}
                {displayedTenants.length > 0
                  ? Math.round(
                      (displayedTenants.filter(
                        (t) => t.payment_status === "Paid"
                      ).length /
                        displayedTenants.length) *
                        100
                    )
                  : 0}
                %
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Tenant Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Tenant Details - {selectedTenant?.name}
            </DialogTitle>
            <DialogDescription>
              Complete tenant information and payment status
            </DialogDescription>
          </DialogHeader>

          {selectedTenant && (
            <div className="space-y-6">
              {/* Tenant Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage
                        src={selectedTenant.avatar}
                        alt={selectedTenant.name}
                      />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {selectedTenant.name
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {selectedTenant.name}
                      </h3>
                      <p className="text-muted-foreground">
                        {selectedTenant.email}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {selectedTenant.phone}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">
                      Room {selectedTenant.rooms?.number}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Bed {selectedTenant.bed_no}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Joined:{" "}
                      {new Date(
                        selectedTenant.join_date || selectedTenant.joinDate
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="border rounded-lg p-4 space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <IndianRupee className="h-4 w-4" />
                  Payment Information
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">
                      Monthly Rent
                    </Label>
                    <div className="text-2xl font-bold">
                      ₹{selectedTenant.rent?.toLocaleString()}
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm text-muted-foreground">
                      Payment Status
                    </Label>
                    <div className="mt-1">
                      <Badge
                        variant={getStatusColor(selectedTenant.payment_status)}
                        className="capitalize"
                      >
                        {selectedTenant.payment_status === "Paid" && (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        )}
                        {selectedTenant.payment_status === "Due" && (
                          <AlertCircle className="h-3 w-3 mr-1" />
                        )}
                        {selectedTenant.payment_status === "Partial" && (
                          <Clock className="h-3 w-3 mr-1" />
                        )}
                        {selectedTenant.payment_status || "Due"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">
                      Tenant Status
                    </Label>
                    <div className="mt-1">
                      <Badge variant="outline">{selectedTenant.status}</Badge>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm text-muted-foreground">
                      Payment Method
                    </Label>
                    <div className="text-sm mt-1 capitalize">
                      {selectedTenant.payment_method || "Cash"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">
                      Emergency Contact
                    </Label>
                    <div className="text-sm mt-1">
                      {selectedTenant.emergency_contact ||
                        selectedTenant.emergencyContact ||
                        "Not provided"}
                    </div>
                  </div>
                </div>

                {selectedTenant.address && (
                  <div>
                    <Label className="text-sm text-muted-foreground">
                      Address
                    </Label>
                    <div className="text-sm mt-1">{selectedTenant.address}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsViewDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Tenant Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Tenant - {editingTenant?.name}
            </DialogTitle>
            <DialogDescription>
              Update tenant information and payment details
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
  <div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <Label htmlFor="edit-paymentStatus">Payment Status</Label>
    <Select
      value={editFormData.payment_status}
      onValueChange={(value) =>
        setEditFormData({ ...editFormData, payment_status: value })
      }
    >
      <SelectTrigger>
        <SelectValue placeholder="Select payment status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Paid">Paid</SelectItem>
        <SelectItem value="Due">Due</SelectItem>
        <SelectItem value="Partial">Partial</SelectItem>
      </SelectContent>
    </Select>
  </div>
  <div className="space-y-2">
    <Label htmlFor="edit-paymentMode">Payment Mode</Label>
<Select
  value={editFormData.payment_mode || ''}
  onValueChange={(value) =>
    setEditFormData({ ...editFormData, payment_mode: value })
  }
>
  <SelectTrigger>
    <SelectValue placeholder="Select payment mode" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="cash">Cash</SelectItem>
    <SelectItem value="upi">UPI</SelectItem>
    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
    <SelectItem value="card">Card</SelectItem>
    <SelectItem value="cheque">Cheque</SelectItem>
  </SelectContent>
</Select>
  </div>
</div>
  <div className="grid grid-cols-2 gap-4">
    <div className="space-y-2">
      <Label htmlFor="edit-paymentMethod">Payment Method</Label>
      <Select
        value={editFormData.payment_mode}
        onValueChange={(value) =>
          setEditFormData({ ...editFormData, payment_mode: value })
        }
      >
        <SelectTrigger>
          <SelectValue placeholder="Select payment method" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="cash">Cash</SelectItem>
          <SelectItem value="upi">UPI</SelectItem>
          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
          <SelectItem value="card">Card</SelectItem>
          <SelectItem value="cheque">Cheque</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div className="space-y-2">
      <Label htmlFor="edit-rent">Payment Amount (₹)</Label>
      <Input
        id="edit-rent"
        type="number"
        value={editFormData.rent}
        onChange={(e) =>
          setEditFormData({ ...editFormData, rent: e.target.value })
        }
        placeholder="Enter amount"
      />
    </div>
  </div>
</div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingTenant(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdateTenant}>Update Tenant</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Rent;
