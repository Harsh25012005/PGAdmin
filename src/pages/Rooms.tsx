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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Bed as BedIcon, Edit, Trash2 } from "lucide-react";
import bedFilled from "@/assets/mingcute_bed-fill.svg";
import bedOutlined from "@/assets/mingcute_bed-line.svg";

interface Room {
  id: number;
  floor: number;
  number: string;
  type: "AC" | "Non-AC";
  beds: number;
  occupied: number;
  rent: number;
}

const Rooms = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  React.useEffect(() => {
    const fetchRooms = async () => {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .order("id", { ascending: true });
      if (!error && data) setRooms(data as Room[]);
    };
    fetchRooms();
  }, []);

  React.useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    floor: "",
    number: "",
    type: "AC" as "AC" | "Non-AC",
    beds: "",
    occupied: "",
    rent: "",
  });

  const resetForm = () => {
    setFormData({
      floor: "",
      number: "",
      type: "AC",
      beds: "",
      occupied: "",
      rent: "",
    });
  };

  const handleAddRoom = async () => {
    if (
      !formData.floor ||
      !formData.number ||
      !formData.beds ||
      !formData.rent
    ) {
      alert("Please fill in all required fields");
      return;
    }

    const bedsCount = parseInt(formData.beds);
    const occupiedCount = parseInt(formData.occupied) || 0;

    if (bedsCount > 6) {
      alert("Maximum 6 beds allowed per room");
      return;
    }

    if (bedsCount < 1) {
      setIsAddDialogOpen(false);
      resetForm();
      return;
    }

    const { data, error } = await supabase
      .from("rooms")
      .insert([
        {
          floor: parseInt(formData.floor),
          number: formData.number,
          type: formData.type,
          beds: parseInt(formData.beds),
          occupied: parseInt(formData.occupied) || 0,
          rent: parseInt(formData.rent),
        },
      ])
      .select();
    if (!error && data) {
      setRooms((prev) => [...prev, ...data]);
      setToast({ message: "Room added successfully!", type: "success" });
    } else {
      setToast({
        message: "Failed to add room. Please try again.",
        type: "error",
      });
    }
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleUpdateRoom = async () => {
    if (!editingRoom) return;
    const { data, error } = await supabase
      .from("rooms")
      .update({
        floor: parseInt(formData.floor),
        number: formData.number,
        type: formData.type,
        beds: parseInt(formData.beds),
        occupied: parseInt(formData.occupied),
        rent: parseInt(formData.rent),
      })
      .eq("id", editingRoom.id)
      .select();
    if (!error && data) {
      setRooms((prev) =>
        prev.map((r) => (r.id === editingRoom.id ? data[0] : r))
      );
      setToast({ message: "Room updated successfully!", type: "success" });
    }
    setIsEditDialogOpen(false);
    setEditingRoom(null);
    resetForm();
  };

  const handleDeleteRoom = async (id: number) => {
    const { error } = await supabase.from("rooms").delete().eq("id", id);
    if (!error) {
      setRooms((prev) => prev.filter((r) => r.id !== id));
      setToast({ message: "Room deleted successfully!", type: "success" });
    }
  };

  const handleEditRoomClick = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      floor: room.floor.toString(),
      number: room.number,
      type: room.type,
      beds: room.beds.toString(),
      occupied: room.occupied.toString(),
      rent: room.rent.toString(),
    });
    setIsEditDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      {toast && (
        <div
          className={`fixed top-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 px-6 py-3 rounded-lg shadow-lg
            ${
              toast.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }
            animate-fade-in`}
          style={{ minWidth: 280 }}
        >
          {toast.type === "success" ? (
            <svg
              className="h-5 w-5 text-green-500"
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
              className="h-5 w-5 text-red-500"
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
          <h1 className="text-2xl font-bold">Rooms & Bed Management</h1>
          <p className="text-muted-foreground">
            Manage room allocation and bed assignments
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Room
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Room</DialogTitle>
              <DialogDescription>
                Create a new room for your PG. Fill in all the details below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="floor" className="text-right">
                  Floor
                </Label>
                <Input
                  id="floor"
                  type="number"
                  value={formData.floor}
                  onChange={(e) =>
                    setFormData({ ...formData, floor: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="1"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="number" className="text-right">
                  Room No.
                </Label>
                <Input
                  id="number"
                  value={formData.number}
                  onChange={(e) =>
                    setFormData({ ...formData, number: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="101"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: "AC" | "Non-AC") =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select room type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AC">AC</SelectItem>
                    <SelectItem value="Non-AC">Non-AC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="beds" className="text-right">
                  Total Beds
                </Label>
                <Input
                  id="beds"
                  type="number"
                  max={6}
                  value={formData.beds}
                  onChange={(e) =>
                    setFormData({ ...formData, beds: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="4"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="occupied" className="text-right">
                  Occupied
                </Label>
                <Input
                  id="occupied"
                  type="number"
                  value={formData.occupied}
                  onChange={(e) =>
                    setFormData({ ...formData, occupied: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="0"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rent" className="text-right">
                  Rent (₹)
                </Label>
                <Input
                  id="rent"
                  type="number"
                  value={formData.rent}
                  onChange={(e) =>
                    setFormData({ ...formData, rent: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="8000"
                />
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
              <Button type="button" onClick={handleAddRoom}>
                Add Room
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Room Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Room</DialogTitle>
              <DialogDescription>
                Update the room details below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-floor" className="text-right">
                  Floor
                </Label>
                <Input
                  id="edit-floor"
                  type="number"
                  value={formData.floor}
                  onChange={(e) =>
                    setFormData({ ...formData, floor: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="1"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-number" className="text-right">
                  Room No.
                </Label>
                <Input
                  id="edit-number"
                  value={formData.number}
                  onChange={(e) =>
                    setFormData({ ...formData, number: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="101"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-type" className="text-right">
                  Type
                </Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: "AC" | "Non-AC") =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select room type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AC">AC</SelectItem>
                    <SelectItem value="Non-AC">Non-AC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-beds" className="text-right">
                  Total Beds
                </Label>
                <Input
                  id="edit-beds"
                  type="number"
                  min={1}
                  max={6}
                  value={formData.beds}
                  onChange={(e) =>
                    setFormData({ ...formData, beds: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="4"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-occupied" className="text-right">
                  Occupied
                </Label>
                <Input
                  id="edit-occupied"
                  type="number"
                  value={formData.occupied}
                  onChange={(e) =>
                    setFormData({ ...formData, occupied: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="0"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-rent" className="text-right">
                  Rent (₹)
                </Label>
                <Input
                  id="edit-rent"
                  type="number"
                  value={formData.rent}
                  onChange={(e) =>
                    setFormData({ ...formData, rent: e.target.value })
                  }
                  className="col-span-3"
                  placeholder="8000"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditingRoom(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="button" onClick={handleUpdateRoom}>
                Update Room
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{rooms.length}</div>
            <p className="text-sm text-muted-foreground">Total Rooms</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-success">
              {rooms.reduce(
                (sum, r) => sum + (typeof r.beds === "number" ? r.beds : 0),
                0
              )}
            </div>
            <p className="text-sm text-muted-foreground">Total Beds</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-warning">
              {rooms.reduce(
                (sum, r) =>
                  sum + (typeof r.occupied === "number" ? r.occupied : 0),
                0
              )}
            </div>
            <p className="text-sm text-muted-foreground">Occupied</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-success">
              {rooms.reduce(
                (sum, r) =>
                  sum +
                  (typeof r.beds === "number" && typeof r.occupied === "number"
                    ? r.beds - r.occupied
                    : 0),
                0
              )}
            </div>
            <p className="text-sm text-muted-foreground">Available</p>
          </CardContent>
        </Card>
      </div>

      {/* Room List */}
      <Card className="border p-4">
        <CardHeader>
          <CardTitle>Rooms</CardTitle>
          <CardDescription>
            Manage your PG rooms and bed allocations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
            {rooms.map((room) => (
              <Card key={room.id} className="border">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold">Room {room.number}</h3>
                      <p className="text-sm text-muted-foreground">
                        Floor {room.floor}
                      </p>
                    </div>
                    <Badge
                      variant={room.type === "AC" ? "default" : "secondary"}
                    >
                      {room.type}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <BedIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {room.occupied}/{room.beds} beds occupied
                      </span>
                    </div>

                    <div className="flex gap-1">
                      {Array.from({ length: room.beds }, (_, i) => {
                        const isOccupied = i < room.occupied;
                        return (
                          <div key={i} className="relative">
                            <img
                              src={isOccupied ? bedFilled : bedOutlined}
                              alt={
                                isOccupied ? "Occupied Bed" : "Available Bed"
                              }
                              className={`h-5 w-5 transition-colors ${
                                isOccupied
                                  ? "brightness-0 saturate-100 invert-[0.2] sepia-[1] saturate-[5] hue-rotate-[340deg] brightness-[0.9] contrast-[1.1] dark:invert-[0.8] dark:sepia-[1] dark:saturate-[2] dark:hue-rotate-[340deg] dark:brightness-[1.2]"
                                  : "opacity-60 dark:invert dark:brightness-75"
                              }`}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <span className="font-medium">₹{room.rent}/month</span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingRoom(room);
                            setFormData({
                              floor: room.floor.toString(),
                              number: room.number,
                              type: room.type,
                              beds: room.beds.toString(),
                              occupied: room.occupied.toString(),
                              rent: room.rent.toString(),
                            });
                            setIsEditDialogOpen(true);
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Room</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete Room{" "}
                                {room.number}? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  handleDeleteRoom(room.id);
                                }}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Rooms;
