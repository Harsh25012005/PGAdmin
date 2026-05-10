import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Calendar,
  IndianRupee,
  Edit,
  Trash2,
  FileText,
  Download,
  Eye,
  X,
  Upload,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Tenant {
  id: number;
  name: string;
  email: string;
  phone: string;
  room_id: number;
  bed_no: string;
  joinDate: string;
  rent: number;
  deposit: number;
  status: "Active" | "Notice Period" | "Inactive";
  paymentStatus: "Paid" | "Due" | "Partial";
  avatar: string;
  address: string;
  emergencyContact: string;
  idProof: string;
  password: string; // <-- Added password field
  idProofFile?: File | null;
  rooms?: {
    number: string;
    type: string;
  };
}

interface PaymentHistory {
  id: number;
  month: string;
  amount: number;
  status: "Paid" | "Due" | "Partial";
  paidDate?: string;
  dueDate: string;
  paymentType?: "UPI" | "Cash" | "Bank Transfer" | "Card" | "Cheque";
  transactionId?: string;
  remarks?: string;
}

interface Room {
  id: number;
  number: string;
  type: string;
  beds: number;
  occupied: number;
  rent: number;
}

const Tenants = () => {
  // Toast state for success/error messages
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Hide toast after 2 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  const [searchTerm, setSearchTerm] = useState("");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
const [availableBeds, setAvailableBeds] = useState<number[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPaymentHistoryOpen, setIsPaymentHistoryOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [selectedTenantForPayment, setSelectedTenantForPayment] =
    useState<Tenant | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    room_id: "",
    bed_no: "",
    joinDate: "",
    rent: "",
    deposit: "",
    status: "Active" as "Active" | "Notice Period" | "Inactive",
    paymentStatus: "Due" as "Paid" | "Due" | "Partial",
    paymentMethod: "Cash" as
      | "UPI"
      | "Cash"
      | "Bank Transfer"
      | "Card"
      | "Cheque",
    address: "",
    emergencyContact: "",
    idProof: "",
    avatar: "",
    password: "", // <-- Added password field
  });
  const [idProofFile, setIdProofFile] = useState<File | null>(null);
  const [filters, setFilters] = useState({
    status: "All" as "All" | "Active" | "Notice Period" | "Inactive",
    paymentStatus: "All" as "All" | "Paid" | "Due" | "Partial",
    joinDateFrom: "",
    joinDateTo: "",
    rentMin: "",
    rentMax: "",
  });

  // Auto-fill rent when room is selected
  const handleRoomChange = async (roomId: string) => {
  const selectedRoom = rooms.find((room) => room.id.toString() === roomId);
  setFormData({
    ...formData,
    room_id: roomId,
    rent: selectedRoom ? selectedRoom.rent.toString() : "",
    deposit: selectedRoom ? (selectedRoom.rent * 2).toString() : "", // Auto-calculate deposit as 2x rent
    bed_no: ""
  });
  if (selectedRoom) {
    // Always fetch latest tenants for this room
    const { data: roomTenants } = await supabase
      .from("tenants")
      .select("bed_no")
      .eq("room_id", selectedRoom.id);
    // All possible beds for this room
    const bedsArr = Array.from({ length: selectedRoom.beds }, (_, i) => i + 1);
    // Beds that are already assigned (ignore empty/null/undefined)
    const occupiedBeds = (roomTenants || [])
      .map(t => parseInt(t.bed_no))
      .filter(n => !isNaN(n) && n > 0 && bedsArr.includes(n));
    // Only beds not assigned to any tenant
    const available = bedsArr.filter(bed => !occupiedBeds.includes(bed));
    setAvailableBeds(available);
  } else {
    setAvailableBeds([]);
  }
};

  // Handle file upload for ID proof
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIdProofFile(file);
      setFormData({ ...formData, idProof: file.name });
    }
  };

  // Reset form utility
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      room_id: "",
      bed_no: "",
      joinDate: "",
      rent: "",
      deposit: "",
      status: "Active",
      paymentStatus: "Due",
      paymentMethod: "Cash",
      address: "",
      emergencyContact: "",
      idProof: "",
      avatar: "",
      password: "", // <-- Reset password
    });
    setIdProofFile(null);
  };

  // Reset filters utility
  const resetFilters = () => {
    setFilters({
      status: "All",
      paymentStatus: "All",
      joinDateFrom: "",
      joinDateTo: "",
      rentMin: "",
      rentMax: "",
    });
  };

  // Payment history state for selected tenant
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);



  useEffect(() => {
  const fetchRoomsAndTenants = async () => {
    const { data: roomData } = await supabase
      .from("rooms")
      .select("id, number, type, beds, occupied, rent");
    const { data: tenantData } = await supabase
      .from("tenants")
      .select("*, rooms(number, type)")
      .order("id", { ascending: true });
    setRooms(roomData || []);
    setTenants(tenantData || []);
    // Compute available rooms
    if (roomData && tenantData) {
  const available = roomData.filter((room: Room) => {
    // Use the occupied field directly for accuracy
    return room.occupied < room.beds;
  });
  setAvailableRooms(available);
} else {
  setAvailableRooms([]);
}
  };
  fetchRoomsAndTenants();
}, []);

// Update available beds when room or tenants change
useEffect(() => {
  if (formData.room_id) {
    const selectedRoom = rooms.find((room) => room.id.toString() === formData.room_id);
    if (selectedRoom) {
  // Use the occupied field to determine which beds are available
  // If occupied = 1 and beds = 4, show beds 2,3,4
  // If occupied = 3 and beds = 5, show beds 4,5
  const start = Math.min(selectedRoom.occupied + 1, selectedRoom.beds + 1);
  const bedsArr = [];
  for (let i = start; i <= selectedRoom.beds; i++) {
    bedsArr.push(i);
  }
  setAvailableBeds(bedsArr);
} else {
      setAvailableBeds([]);
    }
  } else {
    setAvailableBeds([]);
  }
}, [formData.room_id, tenants, rooms]);

  const handleAddTenant = async () => {
    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.room_id ||
      !formData.bed_no ||
      !formData.rent ||
      !formData.deposit ||
      !formData.password // <-- password required
    ) {
      setToast({
        message: "Please fill in all required fields",
        type: "error",
      });
      return;
    }
    const { data, error } = await supabase
      .from("tenants")
      .insert([
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          room_id: formData.room_id,
          bed_no: formData.bed_no,
          join_date:
            formData.joinDate || new Date().toISOString().split("T")[0],
          rent: parseInt(formData.rent),
          deposit: parseInt(formData.deposit),
          status: formData.status,
          payment_status: formData.paymentStatus,
          avatar: formData.avatar || "/api/placeholder/40/40",
          address: formData.address,
          emergency_contact: formData.emergencyContact,
          id_proof: formData.idProof,
          password: formData.password, // <-- Save password
        },
      ])
      .select("*, rooms(number, type)");
    if (!error && data) {
      // Sync the occupied count for the assigned room to match tenants count
      await supabase.rpc('update_room_occupied_count', { room_id_param: formData.room_id });
      setTenants((prev) => [...prev, ...data]);
      setIsAddDialogOpen(false);
      resetForm();
      setToast({ message: "Tenant added successfully", type: "success" });
    } else {
      setToast({
        message: "Failed to add tenant. Please try again.",
        type: "error",
      });
    }
  };

  const handleEditTenant = async (tenant: Tenant) => {
    setEditingTenant(tenant);
    setFormData({
  name: tenant.name || "",
  email: tenant.email || "",
  phone: tenant.phone || "",
  room_id: tenant.room_id ? String(tenant.room_id) : "",
  bed_no: tenant.bed_no || "",
  joinDate: tenant.joinDate || "",
  rent: tenant.rent !== undefined && tenant.rent !== null ? tenant.rent.toString() : "",
  deposit: tenant.deposit !== undefined && tenant.deposit !== null ? tenant.deposit.toString() : "",
  status: tenant.status || "Active",
  paymentStatus: tenant.paymentStatus || "Due",
  paymentMethod: "Cash",
  address: tenant.address || "",
  emergencyContact: tenant.emergencyContact || "",
  idProof: tenant.idProof || "",
  avatar: tenant.avatar || "",
  password: tenant.password || "",
});
    // Compute available rooms: not fully occupied or is the tenant's current room
    const filteredRooms = rooms.filter((room) => {
      if (room.id === tenant.room_id) return true;
      return room.occupied < room.beds;
    });
    setAvailableRooms(filteredRooms);
    // Fetch available beds for this room, include the tenant's current bed
    const selectedRoom = rooms.find((room) => room.id === tenant.room_id);
    if (selectedRoom) {
      const { data: roomTenants } = await supabase
        .from("tenants")
        .select("bed_no, id")
        .eq("room_id", selectedRoom.id);
      const bedsArr = Array.from({ length: selectedRoom.beds }, (_, i) => i + 1);
      const occupiedBeds = (roomTenants || [])
        .filter(t => t.id !== tenant.id)
        .map(t => parseInt(t.bed_no))
        .filter(n => !isNaN(n) && n > 0 && bedsArr.includes(n));
      // Always include the current tenant's bed in the options
      const available = bedsArr.filter(bed => !occupiedBeds.includes(bed) || bed === parseInt(tenant.bed_no));
      setAvailableBeds(available);
    } else {
      setAvailableBeds([]);
    }
    setIsEditDialogOpen(true);
  };

  const handleUpdateTenant = async () => {
    if (
      !editingTenant ||
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.room_id ||
      !formData.bed_no ||
      !formData.rent ||
      !formData.password // <-- password required
    ) {
      setToast({
        message: "Please fill in all required fields",
        type: "error",
      });
      return;
    }
    const oldRoomId = editingTenant.room_id;
    const newRoomId = parseInt(formData.room_id);
    const { data, error } = await supabase
      .from("tenants")
      .update({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        room_id: formData.room_id,
        bed_no: formData.bed_no,
        join_date: formData.joinDate,
        rent: parseInt(formData.rent),
        status: formData.status,
        payment_status: formData.paymentStatus,
        avatar: formData.avatar || "/api/placeholder/40/40",
        address: formData.address,
        emergency_contact: formData.emergencyContact,
        id_proof: formData.idProof,
        password: formData.password, // <-- Save password
      })
      .eq("id", editingTenant.id)
      .select("*, rooms(number, type)");
    if (!error && data) {
      setTenants((prev) =>
        prev.map((t) => (t.id === editingTenant.id ? data[0] : t))
      );
      // Sync the occupied count for the old and new room if changed
      if (oldRoomId !== newRoomId) {
        await supabase.rpc('update_room_occupied_count', { room_id_param: oldRoomId });
      }
      await supabase.rpc('update_room_occupied_count', { room_id_param: newRoomId });
      setIsEditDialogOpen(false);
      setEditingTenant(null);
      resetForm();
      setToast({ message: "Tenant updated successfully", type: "success" });
    } else {
      setToast({
        message: "Failed to update tenant. Please try again.",
        type: "error",
      });
    }
  };

  const handleDeleteTenant = async (tenantId: number) => {
    // Find the tenant to get the room_id before deleting
    const tenant = tenants.find((t) => t.id === tenantId);
    const roomId = tenant?.room_id;
    const { error } = await supabase
      .from("tenants")
      .delete()
      .eq("id", tenantId);
    if (!error) {
      setTenants((prev) => prev.filter((t) => t.id !== tenantId));
      // Sync the occupied count for the room after deletion
      if (roomId) {
        await supabase.rpc('update_room_occupied_count', { room_id_param: roomId });
      }
      setToast({ message: "Tenant deleted successfully", type: "success" });
    } else {
      setToast({
        message: "Failed to delete tenant. Please try again.",
        type: "error",
      });
    }
  };

  const handleViewPaymentHistory = async (tenant: Tenant) => {
  setSelectedTenantForPayment(tenant);
  setIsPaymentHistoryOpen(true);

  // Fetch payment history for this tenant from Supabase
  if (!tenant?.id) {
    setPaymentHistory([]);
    return;
  }
  const { data, error } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('payment_date', { ascending: false });

  if (!error && Array.isArray(data)) {
    // Map Supabase data to PaymentHistory interface
    const mapped = data.map((row) => ({
      id: row.id,
      month: new Date(row.payment_date).toLocaleString('default', { month: 'long', year: 'numeric' }),
      amount: Number(row.amount),
      status: row.status,
      paidDate: row.payment_date ? new Date(row.payment_date).toISOString().split('T')[0] : undefined,
      dueDate: row.payment_date ? new Date(row.payment_date).toISOString().split('T')[0] : '',
      paymentType: row.payment_mode,
      transactionId: row.transaction_id,
      remarks: row.remarks,
    }));
    setPaymentHistory(mapped);
  } else {
    setPaymentHistory([]);
  }
};

  // Apply filters and search
  const filteredTenants = tenants.filter((tenant) => {
    // Search filter
    const matchesSearch =
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tenant.rooms?.number || "").includes(searchTerm);

    // Status filter
    const matchesStatus =
      filters.status === "All" || tenant.status === filters.status;

    // Payment status filter
    const matchesPaymentStatus =
      filters.paymentStatus === "All" ||
      tenant.paymentStatus === filters.paymentStatus;

    // PG name filter
    const matchesPGName = true;

    // Join date filter
    const matchesJoinDate =
      (!filters.joinDateFrom ||
        new Date(tenant.joinDate) >= new Date(filters.joinDateFrom)) &&
      (!filters.joinDateTo ||
        new Date(tenant.joinDate) <= new Date(filters.joinDateTo));

    // Rent filter
    const matchesRent =
      (!filters.rentMin || tenant.rent >= parseInt(filters.rentMin)) &&
      (!filters.rentMax || tenant.rent <= parseInt(filters.rentMax));

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPaymentStatus &&
      matchesPGName &&
      matchesJoinDate &&
      matchesRent
    );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-success text-success-foreground";
      case "Notice Period":
        return "bg-warning text-warning-foreground";
      case "Inactive":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-success text-success-foreground";
      case "Due":
        return "bg-destructive text-destructive-foreground";
      case "Partial":
        return "bg-warning text-warning-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // Check if any filters are active
  const hasActiveFilters =
    filters.status !== "All" ||
    filters.paymentStatus !== "All" ||
    filters.joinDateFrom !== "" ||
    filters.joinDateTo !== "" ||
    filters.rentMin !== "" ||
    filters.rentMax !== "";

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

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Tenant Management
          </h1>
          <p className="text-muted-foreground">
            Manage all tenants across your PG properties
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Tenant
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Tenant</DialogTitle>
                <DialogDescription>
                  Add a new tenant to your PG. Fill in all the required details
                  below.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="Enter email address"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="text"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="Enter password"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="room_id">Room Number *</Label>
                    <Select
  value={formData.room_id}
  onValueChange={handleRoomChange}
  disabled={availableRooms.length === 0}
>
  <SelectTrigger>
    <SelectValue placeholder={availableRooms.length === 0 ? "No rooms with available beds" : "Select room"} />
  </SelectTrigger>
  <SelectContent>
    {availableRooms.map((room) => (
      <SelectItem key={room.id} value={room.id.toString()}>
        Room {room.number} - {room.type} (₹{room.rent})
      </SelectItem>
    ))}
  </SelectContent>
</Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bed_no">Bed Number *</Label>
                    <Select
  value={formData.bed_no}
  onValueChange={(value) => setFormData({ ...formData, bed_no: value })}
  disabled={availableBeds.length === 0}
>
  <SelectTrigger>
    <SelectValue placeholder={availableBeds.length === 0 ? "No beds available" : "Select bed"} />
  </SelectTrigger>
  <SelectContent>
    {availableBeds.map((bedNum) => (
      <SelectItem key={bedNum} value={bedNum.toString()}>
        Bed {bedNum}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rent">Monthly Rent (₹) *</Label>
                    <Input
                      id="rent"
                      type="number"
                      value={formData.rent}
                      onChange={(e) =>
                        setFormData({ ...formData, rent: e.target.value })
                      }
                      placeholder="8500"
                      readOnly
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Auto-filled from room selection
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deposit">Security Deposit (₹) *</Label>
                    <Input
                      id="deposit"
                      type="number"
                      value={formData.deposit}
                      onChange={(e) =>
                        setFormData({ ...formData, deposit: e.target.value })
                      }
                      placeholder="17000"
                    />
                    <p className="text-xs text-muted-foreground">
                      Auto-calculated as 2x rent
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="joinDate">Join Date</Label>
                    <Input
                      id="joinDate"
                      type="date"
                      value={formData.joinDate}
                      onChange={(e) =>
                        setFormData({ ...formData, joinDate: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(
                        value: "Active" | "Notice Period" | "Inactive"
                      ) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Notice Period">
                          Notice Period
                        </SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentStatus">Payment Status</Label>
                    <Select
                      value={formData.paymentStatus}
                      onValueChange={(value: "Paid" | "Due" | "Partial") =>
                        setFormData({ ...formData, paymentStatus: value })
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
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Select
                      value={formData.paymentMethod}
                      onValueChange={(
                        value:
                          | "UPI"
                          | "Cash"
                          | "Bank Transfer"
                          | "Card"
                          | "Cheque"
                      ) => setFormData({ ...formData, paymentMethod: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Bank Transfer">
                          Bank Transfer
                        </SelectItem>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Cheque">Cheque</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    {/* Empty space for layout balance */}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Enter full address"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="idProof">ID Proof Upload *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="idProof"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        document.getElementById("idProof")?.click()
                      }
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      {idProofFile ? "Change File" : "Upload ID Proof"}
                    </Button>
                    {idProofFile && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        {idProofFile.name}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setIdProofFile(null);
                            setFormData({ ...formData, idProof: "" });
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload Aadhar Card, Passport, or Driving License (PDF, JPG,
                    PNG)
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="button" onClick={handleAddTenant}>
                  Add Tenant
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {/* Edit Tenant Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Tenant</DialogTitle>
            <DialogDescription>
              Update tenant information below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Enter email address"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone Number *</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-password">Password *</Label>
                <Input
                  id="edit-password"
                  type="text"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Enter password"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-room_id">Room Number *</Label>
                <Select
                  value={formData.room_id}
                  onValueChange={handleRoomChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.filter(room => 
                      room.occupied < room.beds || room.id === editingTenant?.room_id
                    ).map((room) => (
                      <SelectItem key={room.id} value={room.id.toString()}>
                        Room {room.number} - {room.type} (₹{room.rent})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-bed_no">Bed Number *</Label>
                <Select
                  value={formData.bed_no}
                  onValueChange={(value) =>
                    setFormData({ ...formData, bed_no: value })
                  }
                  disabled={availableBeds.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={availableBeds.length === 0 ? "No beds available" : "Select bed"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBeds.map((bedNum) => (
                      <SelectItem key={bedNum} value={bedNum.toString()}>
                        Bed {bedNum}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-rent">Monthly Rent (₹) *</Label>
                <Input
                  id="edit-rent"
                  type="number"
                  value={formData.rent}
                  onChange={(e) =>
                    setFormData({ ...formData, rent: e.target.value })
                  }
                  placeholder="8500"
                  readOnly
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Auto-filled from room selection
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-deposit">Security Deposit (₹) *</Label>
                <Input
                  id="edit-deposit"
                  type="number"
                  value={formData.deposit}
                  onChange={(e) =>
                    setFormData({ ...formData, deposit: e.target.value })
                  }
                  placeholder="17000"
                />
                <p className="text-xs text-muted-foreground">
                  Auto-calculated as 2x rent
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-joinDate">Join Date</Label>
                <Input
                  id="edit-joinDate"
                  type="date"
                  value={formData.joinDate}
                  onChange={(e) =>
                    setFormData({ ...formData, joinDate: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(
                    value: "Active" | "Notice Period" | "Inactive"
                  ) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Notice Period">Notice Period</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-paymentStatus">Payment Status</Label>
                <Select
                  value={formData.paymentStatus}
                  onValueChange={(value: "Paid" | "Due" | "Partial") =>
                    setFormData({ ...formData, paymentStatus: value })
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
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-paymentMethod">Payment Method</Label>
                <Select
                  value={formData.paymentMethod}
                  onValueChange={(
                    value: "UPI" | "Cash" | "Bank Transfer" | "Card" | "Cheque"
                  ) => setFormData({ ...formData, paymentMethod: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                {/* Empty space for layout balance */}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-address">Address</Label>
              <Textarea
                id="edit-address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="Enter full address"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-idProof">ID Proof Upload *</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="edit-idProof"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    document.getElementById("edit-idProof")?.click()
                  }
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  {idProofFile ? "Change File" : "Upload ID Proof"}
                </Button>
                {idProofFile && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    {idProofFile.name}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIdProofFile(null);
                        setFormData({ ...formData, idProof: "" });
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Upload Aadhar Card, Passport, or Driving License (PDF, JPG, PNG)
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingTenant(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleUpdateTenant}>
              Update Tenant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment History Dialog */}
      <Dialog
        open={isPaymentHistoryOpen}
        onOpenChange={setIsPaymentHistoryOpen}
      >
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Payment History - {selectedTenantForPayment?.name}
            </DialogTitle>
            <DialogDescription>
              Complete payment history for Room{" "}
              {selectedTenantForPayment?.rooms?.number}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Paid Date</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentHistory.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      {payment.month}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <IndianRupee className="h-3 w-3" />
                        {payment.amount.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {new Date(payment.dueDate).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      {payment.paidDate ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {new Date(payment.paidDate).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {payment.paymentType ? (
                        <span className="text-sm text-foreground">
                          {payment.paymentType}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getPaymentStatusColor(payment.status)}>
                        {payment.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsPaymentHistoryOpen(false);
                setSelectedTenantForPayment(null);
              }}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Filter Dialog */}
      <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Tenants
            </DialogTitle>
            <DialogDescription>
              Apply filters to narrow down the tenant list
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="filter-status">Status</Label>
                <Select
                  value={filters.status}
                  onValueChange={(
                    value: "All" | "Active" | "Notice Period" | "Inactive"
                  ) => setFilters({ ...filters, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Status</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Notice Period">Notice Period</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-paymentStatus">Payment Status</Label>
                <Select
                  value={filters.paymentStatus}
                  onValueChange={(value: "All" | "Paid" | "Due" | "Partial") =>
                    setFilters({ ...filters, paymentStatus: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Payment Status</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Due">Due</SelectItem>
                    <SelectItem value="Partial">Partial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={resetFilters}>
              Clear All
            </Button>
            <Button type="button" onClick={() => setIsFilterDialogOpen(false)}>
              Apply Filters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Tenants
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {tenants.length}
                </p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Active Tenants
                </p>
                <p className="text-2xl font-bold text-success">
                  {tenants.filter((t) => t.status === "Active").length}
                </p>
              </div>
              <Users className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Inactive Tenants
                </p>
                <p className="text-2xl font-bold text-destructive">
                  {tenants.filter((t) => t.status === "Inactive").length}
                </p>
              </div>
              <Users className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Notice Period Tenants
                </p>
                <p className="text-2xl font-bold text-warning">
                  {tenants.filter((t) => t.status === "Notice Period").length}
                </p>
              </div>
              <Users className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tenants by name, email, PG, or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Dialog
            open={isFilterDialogOpen}
            onOpenChange={setIsFilterDialogOpen}
          >
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 w-5 p-0 text-xs"
                  >
                    !
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
          </Dialog>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {filters.status !== "All" && (
            <Badge variant="outline" className="flex items-center gap-1">
              Status: {filters.status}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setFilters({ ...filters, status: "All" })}
              />
            </Badge>
          )}
          {filters.paymentStatus !== "All" && (
            <Badge variant="outline" className="flex items-center gap-1">
              Payment: {filters.paymentStatus}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setFilters({ ...filters, paymentStatus: "All" })}
              />
            </Badge>
          )}
          {false && (
            <Badge variant="outline" className="flex items-center gap-1">
              <X className="h-3 w-3 cursor-pointer" />
            </Badge>
          )}
          {(filters.joinDateFrom || filters.joinDateTo) && (
            <Badge variant="outline" className="flex items-center gap-1">
              Date: {filters.joinDateFrom || "Start"} -{" "}
              {filters.joinDateTo || "End"}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() =>
                  setFilters({ ...filters, joinDateFrom: "", joinDateTo: "" })
                }
              />
            </Badge>
          )}
          {(filters.rentMin || filters.rentMax) && (
            <Badge variant="outline" className="flex items-center gap-1">
              Rent: ₹{filters.rentMin || "0"} - ₹{filters.rentMax || "∞"}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() =>
                  setFilters({ ...filters, rentMin: "", rentMax: "" })
                }
              />
            </Badge>
          )}
        </div>
      )}

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredTenants.length} of {tenants.length} tenants
      </div>

      {/* Tenants Table */}
      <Card className="bg-card border">
        <CardHeader className="p-4">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            All Tenants
          </CardTitle>
          <CardDescription>
            Complete list of tenants across all properties
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Join Date</TableHead>
                <TableHead>Rent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Password</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTenants.map((tenant) => (
                <TableRow key={tenant.id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={tenant.avatar} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {tenant.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">
                          {tenant.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tenant.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        {tenant.phone}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {tenant.address}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground"></p>
                      <p className="text-sm text-muted-foreground">
                        Room {tenant.rooms?.number}, Bed {tenant.bed_no}
                      </p>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      {new Date(tenant.joinDate).toLocaleDateString()}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-1 font-medium text-foreground">
                      <IndianRupee className="h-3 w-3" />
                      {tenant.rent.toLocaleString()}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge className={getStatusColor(tenant.status)}>
                      {tenant.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
  {tenant.password}
</TableCell>
<TableCell className="text-right">
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon" className="h-8 w-8">
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() => handleEditTenant(tenant)}
                        >
                          <Edit className="h-4 w-4" />
                          Edit Tenant
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() => handleViewPaymentHistory(tenant)}
                        >
                          <IndianRupee className="h-4 w-4" />
                          Payment History
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem
                              className="flex items-center gap-2 text-destructive cursor-pointer"
                              onSelect={(e) => e.preventDefault()}
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove Tenant
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove Tenant</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to remove {tenant.name}{" "}
                                from ? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteTenant(tenant.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Remove Tenant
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

          {filteredTenants.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                No tenants found
              </h3>
              <p className="text-muted-foreground">
                {hasActiveFilters
                  ? "Try adjusting your filters or search terms"
                  : "Get started by adding your first tenant"}
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  onClick={resetFilters}
                  className="mt-4"
                >
                  Clear all filters
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Tenants;
