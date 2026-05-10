import React, { useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  Calendar,
  User,
  Home,
  MoreHorizontal,
} from "lucide-react";

const Complaints = () => {
  // Add Complaint dialog state and form
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    title: "",
    description: "",
    type: "",
    author: "",
    customType: "",
    status: "pending",
  });

  const handleAddComplaint = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const complaintType =
      addForm.type === "Other" && addForm.customType
        ? addForm.customType
        : addForm.type;
    const newComplaint = {
      tenant: addForm.author,
      type: complaintType,
      issue: addForm.title,
      status: addForm.status,
      date: new Date().toISOString().slice(0, 10),
      description: addForm.description,
    };
    const { data, error } = await supabase
      .from("complaints")
      .insert([newComplaint])
      .select();
    if (!error && data && data.length > 0) {
      setComplaints([data[0], ...complaints]);
      setToast({ message: "Complaint added successfully!", type: "success" });
    } else {
      setToast({ message: "Failed to add complaint", type: "error" });
    }
    setAddForm({
      title: "",
      description: "",
      type: "",
      author: "",
      customType: "",
      status: "pending",
    });
    setAddDialogOpen(false);
  };

  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Calculate real stats from complaints data
  const getComplaintStats = () => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "pending").length;
    const inProgress = complaints.filter(
      (c) => c.status === "in-progress"
    ).length;
    const resolved = complaints.filter((c) => c.status === "resolved").length;

    return { total, pending, inProgress, resolved };
  };

  // Fetch complaints from Supabase on mount
  React.useEffect(() => {
    const fetchComplaints = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .order("date", { ascending: false });
      if (!error && data) {
        setComplaints(data);
      } else {
        setToast({ message: "Failed to fetch complaints", type: "error" });
      }
      setLoading(false);
    };
    fetchComplaints();
  }, []);

  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Edit form state
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    type: "",
    customType: "",
    author: "",
    date: "",
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved":
        return "success";
      case "in-progress":
        return "warning";
      case "pending":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "warning";
      case "low":
        return "secondary";
      default:
        return "secondary";
    }
  };

  // Handler functions
  const handleView = (complaint: any) => {
    setSelectedComplaint(complaint);
    setViewDialogOpen(true);
  };

  const handleEdit = (complaint: any) => {
    setSelectedComplaint(complaint);
    setEditForm({
      title: complaint.issue,
      description: complaint.description,
      type: ["Maintenance", "Cleaning", "Electrical", "Plumbing"].includes(
        complaint.type
      )
        ? complaint.type
        : complaint.type
        ? "Other"
        : "",
      customType: [
        "Maintenance",
        "Cleaning",
        "Electrical",
        "Plumbing",
      ].includes(complaint.type)
        ? ""
        : complaint.type,
      author: complaint.tenant,
      date: complaint.date,
    });
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    const updatedType =
      editForm.type === "Other" && editForm.customType
        ? editForm.customType
        : editForm.type;
    if (!selectedComplaint) return;
    const { data, error } = await supabase
      .from("complaints")
      .update({
        issue: editForm.title,
        description: editForm.description,
        type: updatedType,
      })
      .eq("id", selectedComplaint.id)
      .select();
    if (!error && data && data.length > 0) {
      setComplaints(
        complaints.map((c) =>
          c.id === selectedComplaint.id ? { ...c, ...data[0] } : c
        )
      );
      setToast({ message: "Complaint updated successfully!", type: "success" });
    } else {
      setToast({ message: "Failed to update complaint", type: "error" });
    }
    setEditDialogOpen(false);
    setSelectedComplaint(null);
  };

  const handleDelete = (complaint: any) => {
    setSelectedComplaint(complaint);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedComplaint) return;
    const { error } = await supabase
      .from("complaints")
      .delete()
      .eq("id", selectedComplaint.id);
    if (!error) {
      setComplaints(complaints.filter((c) => c.id !== selectedComplaint.id));
      setToast({ message: "Complaint deleted successfully!", type: "success" });
    } else {
      setToast({ message: "Failed to delete complaint", type: "error" });
    }
    setDeleteDialogOpen(false);
    setSelectedComplaint(null);
  };

  const handleUpdateStatus = (status: string) => {
    if (selectedComplaint) {
      setComplaints(
        complaints.map((c) =>
          c.id === selectedComplaint.id ? { ...c, status } : c
        )
      );
      setViewDialogOpen(false);
      setSelectedComplaint(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Complaint Management</h1>
          <p className="text-muted-foreground">
            Track and resolve tenant complaints
          </p>
        </div>
        <Button
          onClick={() => setAddDialogOpen(true)}
          className="bg-primary text-primary-foreground"
        >
          + Add Complaint
        </Button>
      </div>

      {/* Add Complaint Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Complaint</DialogTitle>
            <DialogDescription>
              Fill in the details below to add a new complaint.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleAddComplaint}
            className="space-y-4"
            autoComplete="off"
          >
            <div className="space-y-2">
              <Label htmlFor="complain-title">Complaint Title</Label>
              <Input
                id="complain-title"
                required
                value={addForm.title}
                onChange={(e) =>
                  setAddForm({ ...addForm, title: e.target.value })
                }
                placeholder="Enter complaint title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="complain-description">Description</Label>
              <Textarea
                id="complain-description"
                required
                value={addForm.description}
                onChange={(e) =>
                  setAddForm({ ...addForm, description: e.target.value })
                }
                placeholder="Describe the complaint"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="complain-type">Type</Label>
              <Select
                value={addForm.type}
                onValueChange={(value) =>
                  setAddForm({ ...addForm, type: value })
                }
                required
              >
                <SelectTrigger id="complain-type">
                  <SelectValue placeholder="Select complaint type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Cleaning">Cleaning</SelectItem>
                  <SelectItem value="Electrical">Electrical</SelectItem>
                  <SelectItem value="Plumbing">Plumbing</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {addForm.type === "Other" && (
                <Input
                  className="mt-2"
                  placeholder="Enter custom type"
                  value={addForm.customType || ""}
                  onChange={(e) =>
                    setAddForm({ ...addForm, customType: e.target.value })
                  }
                />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="complain-author">Author</Label>
              <Input
                id="complain-author"
                required
                value={addForm.author}
                onChange={(e) =>
                  setAddForm({ ...addForm, author: e.target.value })
                }
                placeholder="Enter author name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="complain-status">Status</Label>
              <Select
                value={addForm.status}
                onValueChange={(value) =>
                  setAddForm({ ...addForm, status: value })
                }
                required
              >
                <SelectTrigger id="complain-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Submit</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Stats - Real Data */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              <div>
                <div className="text-2xl font-bold">
                  {loading ? "..." : getComplaintStats().total}
                </div>
                <p className="text-sm text-muted-foreground">
                  Total Complaints
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-warning" />
              <div>
                <div className="text-2xl font-bold">
                  {loading ? "..." : getComplaintStats().pending}
                </div>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">
                  {loading ? "..." : getComplaintStats().inProgress}
                </div>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              <div>
                <div className="text-2xl font-bold">
                  {loading ? "..." : getComplaintStats().resolved}
                </div>
                <p className="text-sm text-muted-foreground">Resolved</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Complaints Table */}
      <Card className="border bg-card">
        <CardHeader className="p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Complaints</h2>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {complaints.map((complaint) => (
                <TableRow key={complaint.id}>
                  <TableCell>{complaint.issue}</TableCell>
                  <TableCell
                    className="max-w-xs truncate"
                    title={complaint.description}
                  >
                    {complaint.description.length > 60
                      ? complaint.description.slice(0, 60) + "..."
                      : complaint.description}
                  </TableCell>
                  <TableCell>{complaint.type}</TableCell>
                  <TableCell>{complaint.tenant}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(complaint.status)}>
                      {complaint.status.charAt(0).toUpperCase() +
                        complaint.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>{complaint.date}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleView(complaint)}
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(complaint)}
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(complaint)}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <div className="flex items-start justify-between gap-4">
            <DialogHeader className="flex-1">
              <DialogTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                Complaint Details
              </DialogTitle>
              <DialogDescription>
                Complete information about the selected complaint
              </DialogDescription>
            </DialogHeader>
            {selectedComplaint && (
              <div className="space-y-2 min-w-[200px]">
                <Label className="text-sm font-medium">Current Status</Label>
                <Select
                  value={selectedComplaint.status}
                  onValueChange={(value) => {
                    setComplaints(
                      complaints.map((c) =>
                        c.id === selectedComplaint.id
                          ? { ...c, status: value }
                          : c
                      )
                    );
                    setSelectedComplaint({
                      ...selectedComplaint,
                      status: value,
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          {selectedComplaint && (
            <div className="space-y-6 mt-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <User className="h-4 w-4" /> Author
                  </div>
                  <div className="text-base font-medium">
                    {selectedComplaint.tenant}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Complaint Type
                  </div>
                  <div className="text-base font-medium">
                    {selectedComplaint.type}
                  </div>
                </div>
              </div>
              <hr />
              <div>
                <div className="text-xs text-muted-foreground mb-1">
                  Complaint Title
                </div>
                <div className="text-base font-medium">
                  {selectedComplaint.issue}
                </div>
              </div>
              <hr />
              <div>
                <div className="text-xs text-muted-foreground mb-1">
                  Description
                </div>
                <div className="text-base whitespace-pre-line">
                  {selectedComplaint.description}
                </div>
              </div>
              <hr />
              <div>
                <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> Date Reported
                </div>
                <div className="text-base">{selectedComplaint.date}</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Complaint</DialogTitle>
            <DialogDescription>
              Update complaint details below.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEditSave();
            }}
            className="space-y-4"
            autoComplete="off"
          >
            <div className="space-y-2">
              <Label htmlFor="edit-title">Complaint Title</Label>
              <Input
                id="edit-title"
                required
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
                placeholder="Enter complaint title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                required
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                placeholder="Describe the complaint"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-type">Type</Label>
              <Select
                value={editForm.type}
                onValueChange={(value) =>
                  setEditForm({ ...editForm, type: value })
                }
                required
              >
                <SelectTrigger id="edit-type">
                  <SelectValue placeholder="Select complaint type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Cleaning">Cleaning</SelectItem>
                  <SelectItem value="Electrical">Electrical</SelectItem>
                  <SelectItem value="Plumbing">Plumbing</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {editForm.type === "Other" && (
                <Input
                  className="mt-2"
                  placeholder="Enter custom type"
                  value={editForm.customType || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, customType: e.target.value })
                  }
                />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-author">Author</Label>
              <Input
                id="edit-author"
                value={editForm.author}
                disabled
                readOnly
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-date">Date</Label>
              <Input id="edit-date" value={editForm.date} disabled readOnly />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              Delete Complaint
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this complaint? This action cannot
              be undone.
              {selectedComplaint && (
                <div className="mt-3 p-3 bg-muted rounded-md">
                  <p className="font-medium">Complaint Details:</p>
                  <p className="text-sm">Tenant: {selectedComplaint.tenant}</p>
                  <p className="text-sm">Room: {selectedComplaint.room}</p>
                  <p className="text-sm">Issue: {selectedComplaint.issue}</p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Complaint
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Complaints;
