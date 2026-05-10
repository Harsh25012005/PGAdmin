import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Bell,
  MessageSquare,
  Users,
  Plus,
  X,
  AlertCircle,
  AlertTriangle,
  Megaphone,
  Wrench,
  Lightbulb,
  AlertOctagon,
  Send,
} from "lucide-react";

const Notifications = () => {
  // State for notification creation dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [announcementType, setAnnouncementType] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementMessage, setAnnouncementMessage] = useState("");
  const [recipientType, setRecipientType] = useState("all");
  const [selectedRoom, setSelectedRoom] = useState("");
  
  // Mock data for rooms and templates
  const rooms = [
    { id: 1, number: "101" },
    { id: 2, number: "102" },
    { id: 3, number: "201" },
    { id: 4, number: "202" },
  ];

  const templates = {
    Maintenance: [
      { 
        title: "Scheduled Maintenance", 
        message: "This is to inform you about scheduled maintenance work on [date] from [time]. Please plan accordingly." 
      },
      { 
        title: "Urgent Repair Notice", 
        message: "Urgent repair work is required in [area]. Access will be restricted until further notice." 
      },
    ],
    Announcement: [
      { 
        title: "Monthly Meeting", 
        message: "Monthly tenant meeting is scheduled for [date] at [time] in the common area. Attendance is mandatory." 
      },
      { 
        title: "Holiday Notice", 
        message: "Please be informed that the PG will remain closed on [date] due to [reason]. Plan your stay accordingly." 
      },
    ],
    Complaint: [
      { 
        title: "Noise Complaint", 
        message: "This is a formal complaint regarding excessive noise from your room. Please maintain silence during [quiet hours]." 
      },
      { 
        title: "Cleanliness Issue", 
        message: "This is to bring to your attention the cleanliness issues in [area]. Immediate action is required to maintain hygiene standards." 
      },
    ]
  };

  // Supabase notifications state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch notifications from Supabase
  React.useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      // Dynamically import Supabase client
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      );
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        setNotifications(data);
      }
      setLoading(false);
    };
    fetchNotifications();
  }, []);


  const getTypeColor = (type: string) => {
    switch (type) {
      case "Maintenance":
        return "warning";
      case "Complaint":
        return "destructive";
      case "Announcement":
        return "default";
      default:
        return "secondary";
    }
  };

  // Handle template selection
  const handleTemplateSelect = (template: { title: string; message: string }) => {
    setAnnouncementTitle(template.title);
    setAnnouncementMessage(template.message);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    );
    const { error } = await supabase.from('notifications').insert([
      {
        type: announcementType,
        title: announcementTitle,
        message: announcementMessage,
        recipient_type: recipientType,
        room_number: recipientType === 'specific-room' ? selectedRoom : null,
        status: 'sent',
      }
    ]);
    if (error) {
      alert('Failed to send notification: ' + error.message);
      setLoading(false);
      return;
    }
    // Refetch notifications
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });
    setNotifications(data || []);
    setLoading(false);
    setIsDialogOpen(false);
    // Reset form
    setAnnouncementType('');
    setAnnouncementTitle('');
    setAnnouncementMessage('');
    setRecipientType('all');
    setSelectedRoom('');
  };

  // Get icon for announcement type
  const getAnnouncementTypeIcon = (type: string) => {
    switch (type) {
      case 'Maintenance':
        return <Wrench className="h-4 w-4 mr-2" />;
      case 'Announcement':
        return <Megaphone className="h-4 w-4 mr-2" />;
      case 'Complaint':
        return <AlertTriangle className="h-4 w-4 mr-2" />;
      default:
        return <Bell className="h-4 w-4 mr-2" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">
            Send messages and manage communications
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Notification
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Create New Notification</DialogTitle>
                <DialogDescription>
                  Send a new notification to selected recipients
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                {/* Announcement Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Announcement Type</label>
                  <Select
                    value={announcementType}
                    onValueChange={setAnnouncementType}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Maintenance">
                        <div className="flex items-center">
                          <Wrench className="h-4 w-4 mr-2" />
                          Maintenance
                        </div>
                      </SelectItem>
                      <SelectItem value="Announcement">
                        <div className="flex items-center">
                          <Megaphone className="h-4 w-4 mr-2" />
                          Announcement
                        </div>
                      </SelectItem>
                      <SelectItem value="Complaint">
                        <div className="flex items-center">
                          <AlertTriangle className="h-4 w-4 mr-2" />
                          Complaint
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Templates */}
                {announcementType && templates[announcementType as keyof typeof templates] && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Templates</label>
                    <div className="grid grid-cols-1 gap-2">
                      {templates[announcementType as keyof typeof templates].map((template, index) => (
                        <div
                          key={index}
                          className="border rounded-md p-3 text-sm cursor-pointer hover:bg-accent"
                          onClick={() => handleTemplateSelect(template)}
                        >
                          <div className="font-medium">{template.title}</div>
                          <div className="text-muted-foreground line-clamp-2">
                            {template.message}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Title */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Enter announcement title"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Message</label>
                  <Textarea
                    placeholder="Enter your message here..."
                    className="min-h-[100px]"
                    value={announcementMessage}
                    onChange={(e) => setAnnouncementMessage(e.target.value)}
                    required
                  />
                </div>

                {/* Recipient Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Send To</label>
                  <Select
                    value={recipientType}
                    onValueChange={setRecipientType}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select recipients" />
                    </SelectTrigger>
                    <SelectContent>
  <SelectItem value="all">All Tenants</SelectItem>
  <SelectItem value="specific-room">Specific Room</SelectItem>
  <SelectItem value="fee-remaining">Fees Remaining Tenants</SelectItem>
</SelectContent>
                  </Select>
                </div>

                {/* Room Selection */}
                {recipientType === 'specific-room' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Select Room</label>
                    <Select
                      value={selectedRoom}
                      onValueChange={setSelectedRoom}
                      required={recipientType === 'specific-room'}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a room" />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms.map((room) => (
                          <SelectItem key={room.id} value={room.number}>
                            Room {room.number}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  <Send className="h-4 w-4 mr-2" />
                  Send Notification
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

{/* Recent Notifications */}
      <Card className="border">
        <CardHeader className="p-4">
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>Notifications sent by admin</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm border">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-3 py-2 border">Type</th>
                    <th className="px-3 py-2 border">Title</th>
                    <th className="px-3 py-2 border">Message</th>
                    <th className="px-3 py-2 border">Recipient Type</th>
                    <th className="px-3 py-2 border">Room Number</th>
                    <th className="px-3 py-2 border">Status</th>
                    <th className="px-3 py-2 border">Date</th>
                    <th className="px-3 py-2 border">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((n) => (
                    <tr key={n.id} className="border-b">
                      <td className="px-3 py-2 border">{n.type}</td>
                      <td className="px-3 py-2 border">{n.title}</td>
                      <td className="px-3 py-2 border max-w-xs truncate" title={n.message}>{n.message}</td>
                      <td className="px-3 py-2 border">{n.recipient_type}</td>
                      <td className="px-3 py-2 border">{n.room_number || '-'}</td>
                      <td className="px-3 py-2 border">{n.status}</td>
                      <td className="px-3 py-2 border">{n.created_at ? new Date(n.created_at).toLocaleDateString() : '-'}</td>
                      <td className="px-3 py-2 border">{n.created_at ? new Date(n.created_at).toLocaleTimeString() : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Notifications;
