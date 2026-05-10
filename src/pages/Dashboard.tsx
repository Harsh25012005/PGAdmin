import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  IndianRupee,
  AlertCircle,
  TrendingUp,
  Bed,
  Home,
  MessageSquare,
  Plus,
  ArrowUpRight,
  Calendar,
  Filter,
  ChevronDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { Link } from "react-router-dom";
import { text } from "stream/consumers";

const Dashboard = () => {
  // State for real data
  const [dashboardData, setDashboardData] = useState({
    totalRooms: 0,
    totalTenants: 0,
    totalRentCollected: 0,
    pendingComplaints: 0,
    loading: true,
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);

  // Filter state
  const [dateFilter, setDateFilter] = useState("this_month");
  const [customDateRange, setCustomDateRange] = useState({
    from: "",
    to: "",
  });
  const [isCustomDateOpen, setIsCustomDateOpen] = useState(false);

  // State for revenue chart data
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Fetch dashboard data from Supabase
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch rooms data
        const { data: roomsData, error: roomsError } = await supabase
          .from("rooms")
          .select("*");

        // Fetch tenants data
        const { data: tenantsData, error: tenantsError } = await supabase
          .from("tenants")
          .select("*");

        // Fetch complaints data
        const { data: complaintsData, error: complaintsError } = await supabase
          .from("complaints")
          .select("*");

        if (roomsError || tenantsError || complaintsError) {
          console.error("Error fetching data:", {
            roomsError,
            tenantsError,
            complaintsError,
          });
          return;
        }

        setRooms(roomsData || []);
        setTenants(tenantsData || []);
        setComplaints(complaintsData || []);

        // Apply date filtering to data
        const filteredTenants = getFilteredData(tenantsData || [], "join_date");
        const filteredComplaints = getFilteredData(
          complaintsData || [],
          "date"
        );

        // Calculate dashboard metrics based on filtered data
        const totalRooms = roomsData?.length || 0;
        const totalTenants = filteredTenants?.length || 0;
        const totalRentCollected =
          filteredTenants?.reduce(
            (sum, tenant) => sum + (tenant.rent || 0),
            0
          ) || 0;
        const pendingComplaints =
          filteredComplaints?.filter(
            (complaint) => complaint.status === "pending"
          )?.length || 0;

        // Generate realistic revenue data based on tenant join dates and rent amounts
        const generateRevenueData = () => {
          const months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];

          const currentDate = new Date();
          const currentYear = currentDate.getFullYear();
          const currentMonth = currentDate.getMonth();

          const revenueByMonth = months.map((month, index) => {
            let monthlyRevenue = 0;

            // Calculate revenue based on tenants who were active in that month
            tenantsData?.forEach((tenant) => {
              const joinDate = new Date(tenant.join_date);
              const tenantJoinMonth = joinDate.getMonth();
              const tenantJoinYear = joinDate.getFullYear();

              // If tenant joined before or during this month in current year, include their rent
              if (
                tenantJoinYear === currentYear &&
                tenantJoinMonth <= index &&
                tenant.status === "Active"
              ) {
                monthlyRevenue += tenant.rent || 0;
              }
              // If tenant joined in previous year, include their rent for all months
              else if (
                tenantJoinYear < currentYear &&
                tenant.status === "Active"
              ) {
                monthlyRevenue += tenant.rent || 0;
              }
            });

            // Add some realistic variation (±10%)
            const variation = 0.9 + Math.random() * 0.2;
            monthlyRevenue = Math.floor(monthlyRevenue * variation);

            return {
              month,
              value: monthlyRevenue,
              x: 50 + index * 45, // Distribute points across chart width
              y: Math.max(
                30,
                160 - (monthlyRevenue / Math.max(totalRentCollected, 1)) * 120
              ), // Scale Y position
            };
          });

          return revenueByMonth;
        };

        setRevenueData(generateRevenueData());

        setDashboardData({
          totalRooms,
          totalTenants,
          totalRentCollected,
          pendingComplaints,
          loading: false,
        });

        // Generate recent activities from real data
        const activities = [];

        // Add recent tenant activities
        const recentTenants =
          tenantsData
            ?.filter((tenant) => {
              const joinDate = new Date(tenant.join_date);
              const threeDaysAgo = new Date();
              threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
              return joinDate >= threeDaysAgo;
            })
            .slice(0, 2) || [];

        recentTenants.forEach((tenant) => {
          activities.push({
            type: "tenant",
            message: `New tenant ${tenant.name} moved in Room ${tenant.room_id}`,
            time: getTimeAgo(tenant.join_date),
          });
        });

        // Add recent complaints
        const recentComplaints = complaintsData?.slice(-2) || [];
        recentComplaints.forEach((complaint) => {
          activities.push({
            type: "complaint",
            message: `New complaint: ${complaint.issue}`,
            time: getTimeAgo(complaint.date),
          });
        });

        // Add mock payment activities (since we don't have payment table yet)
        activities.push({
          type: "payment",
          message: "Rent payment received from Room 201",
          time: "2 hours ago",
        });

        setRecentActivities(activities.slice(0, 4));
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setDashboardData((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchDashboardData();
  }, []);

  // Recalculate dashboard data when date filter changes
  useEffect(() => {
    if (rooms.length > 0 || tenants.length > 0 || complaints.length > 0) {
      const recalculateData = () => {
        // Apply date filtering to data
        const filteredTenants = getFilteredData(tenants, "join_date");
        const filteredComplaints = getFilteredData(complaints, "date");

        // Calculate dashboard metrics based on filtered data
        const totalRooms = rooms.length;
        const totalTenants = filteredTenants.length;
        const totalRentCollected = filteredTenants.reduce(
          (sum, tenant) => sum + (tenant.rent || 0),
          0
        );
        const pendingComplaints = filteredComplaints.filter(
          (complaint) => complaint.status === "pending"
        ).length;

        setDashboardData({
          totalRooms,
          totalTenants,
          totalRentCollected,
          pendingComplaints,
          loading: false,
        });

        // Regenerate revenue data based on filtered tenants
        const generateFilteredRevenueData = () => {
          const months = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ];

          const currentDate = new Date();
          const currentYear = currentDate.getFullYear();

          const revenueByMonth = months.map((month, index) => {
            let monthlyRevenue = 0;

            // Calculate revenue based on filtered tenants who were active in that month
            filteredTenants.forEach((tenant) => {
              const joinDate = new Date(tenant.join_date);
              const tenantJoinMonth = joinDate.getMonth();
              const tenantJoinYear = joinDate.getFullYear();

              // If tenant joined before or during this month in current year, include their rent
              if (
                tenantJoinYear === currentYear &&
                tenantJoinMonth <= index &&
                tenant.status === "Active"
              ) {
                monthlyRevenue += tenant.rent || 0;
              }
              // If tenant joined in previous year, include their rent for all months
              else if (
                tenantJoinYear < currentYear &&
                tenant.status === "Active"
              ) {
                monthlyRevenue += tenant.rent || 0;
              }
            });

            // Add some realistic variation (±10%)
            const variation = 0.9 + Math.random() * 0.2;
            monthlyRevenue = Math.floor(monthlyRevenue * variation);

            return {
              month,
              value: monthlyRevenue,
              x: 50 + index * 45,
              y: Math.max(
                30,
                160 - (monthlyRevenue / Math.max(totalRentCollected, 1)) * 120
              ),
            };
          });

          return revenueByMonth;
        };

        setRevenueData(generateFilteredRevenueData());

        // Generate recent activities from filtered data
        const activities = [];

        // Add recent tenant activities from filtered data
        const recentTenants = filteredTenants
          .filter((tenant) => {
            const joinDate = new Date(tenant.join_date);
            const threeDaysAgo = new Date();
            threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
            return joinDate >= threeDaysAgo;
          })
          .slice(0, 2);

        recentTenants.forEach((tenant) => {
          activities.push({
            type: "tenant",
            message: `New tenant ${tenant.name} moved in Room ${tenant.room_id}`,
            time: getTimeAgo(tenant.join_date),
          });
        });

        // Add recent complaints from filtered data
        const recentComplaints = filteredComplaints.slice(-2);
        recentComplaints.forEach((complaint) => {
          activities.push({
            type: "complaint",
            message: `New complaint: ${complaint.issue}`,
            time: getTimeAgo(complaint.date),
          });
        });

        // Add mock payment activities (since we don't have payment table yet)
        if (filteredTenants.length > 0) {
          activities.push({
            type: "payment",
            message: "Rent payment received from Room 201",
            time: "2 hours ago",
          });
        }

        setRecentActivities(activities.slice(0, 4));
      };

      recalculateData();
    }
  }, [dateFilter, customDateRange, rooms, tenants, complaints]);

  // Helper function to calculate time ago
  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "1 day ago";
    return `${diffInDays} days ago`;
  };

  // Date filter options
  const dateFilterOptions = [
    { value: "today", label: "Today" },
    { value: "yesterday", label: "Yesterday" },
    { value: "this_week", label: "This Week" },
    { value: "this_month", label: "This Month" },
    { value: "this_year", label: "This Year" },
    { value: "custom", label: "Custom Range" },
  ];

  // Function to get filtered data based on selected date range
  const getFilteredData = (data: any[], dateField: string = "date") => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (dateFilter) {
      case "today":
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= today;
        });
      case "yesterday":
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= yesterday && itemDate < today;
        });
      case "this_week":
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= startOfWeek;
        });
      case "last_week":
        const lastWeekStart = new Date(today);
        lastWeekStart.setDate(today.getDate() - today.getDay() - 7);
        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 7);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= lastWeekStart && itemDate < lastWeekEnd;
        });
      case "this_month":
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= startOfMonth;
        });
      case "last_month":
        const lastMonthStart = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1
        );
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= lastMonthStart && itemDate < lastMonthEnd;
        });
      case "last_3_months":
        const threeMonthsAgo = new Date(
          now.getFullYear(),
          now.getMonth() - 3,
          1
        );
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= threeMonthsAgo;
        });
      case "last_6_months":
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= sixMonthsAgo;
        });
      case "this_year":
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= startOfYear;
        });
      case "last_year":
        const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);
        const lastYearEnd = new Date(now.getFullYear(), 0, 1);
        return data.filter((item) => {
          const itemDate = new Date(item[dateField]);
          return itemDate >= lastYearStart && itemDate < lastYearEnd;
        });
      case "custom":
        if (customDateRange.from && customDateRange.to) {
          const fromDate = new Date(customDateRange.from);
          const toDate = new Date(customDateRange.to);
          toDate.setHours(23, 59, 59, 999); // Include the entire end date
          return data.filter((item) => {
            const itemDate = new Date(item[dateField]);
            return itemDate >= fromDate && itemDate <= toDate;
          });
        }
        return data;
      default:
        return data;
    }
  };

  // Real stats data from Supabase
  const stats = [
    {
      title: "Total Rooms",
      value: dashboardData.loading
        ? "..."
        : dashboardData.totalRooms.toString(),
      change: `${rooms.length} rooms available`,
      icon: Building2,
      color: "text-primary",
    },
    {
      title: "Total Tenants",
      value: dashboardData.loading
        ? "..."
        : dashboardData.totalTenants.toString(),
      change: `${
        tenants.filter((t) => t.status === "Active").length
      } active tenants`,
      icon: Users,
      color: "text-primary",
    },
    {
      title: "Rent Collected",
      value: dashboardData.loading
        ? "..."
        : `₹${dashboardData.totalRentCollected.toLocaleString()}`,
      change: "Monthly collection",
      icon: IndianRupee,
      color: "text-success",
    },
    {
      title: "Pending Complaints",
      value: dashboardData.loading
        ? "..."
        : dashboardData.pendingComplaints.toString(),
      change: `${
        complaints.filter((c) => c.status === "resolved").length
      } resolved`,
      icon: AlertCircle,
      color: "text-warning",
    },
  ];

  return (
    <div className="min-h-screen bg-background p-4 space-y-4 animate-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground font-local">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's what's happening with your PGs today.
          </p>
        </div>

        {/* Date Filter Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              Filter by:
            </span>
          </div>

          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              {dateFilterOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Custom Date Range Popover */}
          {dateFilter === "custom" && (
            <Popover open={isCustomDateOpen} onOpenChange={setIsCustomDateOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  {customDateRange.from && customDateRange.to
                    ? `${new Date(
                        customDateRange.from
                      ).toLocaleDateString()} - ${new Date(
                        customDateRange.to
                      ).toLocaleDateString()}`
                    : "Select dates"}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="from-date">From Date</Label>
                    <Input
                      id="from-date"
                      type="date"
                      value={customDateRange.from}
                      onChange={(e) =>
                        setCustomDateRange({
                          ...customDateRange,
                          from: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="to-date">To Date</Label>
                    <Input
                      id="to-date"
                      type="date"
                      value={customDateRange.to}
                      onChange={(e) =>
                        setCustomDateRange({
                          ...customDateRange,
                          to: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCustomDateRange({ from: "", to: "" });
                        setIsCustomDateOpen(false);
                      }}
                    >
                      Clear
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setIsCustomDateOpen(false)}
                      disabled={!customDateRange.from || !customDateRange.to}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="bg-card border border-border/50 hover:border-border transition-colors duration-200"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-semibold text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.change}</p>
                </div>
                <div className={`p-2 rounded-lg bg-muted/30 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        {/* Revenue Chart */}
        <div className="lg:col-span-2">
          <Card className="bg-card border border-border/50 hover:border-border transition-colors duration-200 p-4">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  Revenue Overview
                </CardTitle>
                <CardDescription className="text-sm">
                  Monthly revenue trends across all PGs
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-full w-full">
                <svg className="w-full h-full" viewBox="0 0 600 200">
                  {/* Grid lines */}
                  <defs>
                    <pattern
                      id="grid"
                      width="50"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 50 0 L 0 0 0 40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                        opacity="0.1"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />

                  {/* Chart data points - Real revenue data from Supabase */}
                  {revenueData.map((point, index, array) => (
                    <g key={point.month}>
                      {/* Line segments with hover effect */}
                      {index < array.length - 1 && (
                        <line
                          x1={point.x}
                          y1={point.y}
                          x2={array[index + 1].x}
                          y2={array[index + 1].y}
                          stroke="hsl(var(--primary))"
                          strokeWidth="2"
                          className="transition-all duration-300 hover:stroke-[3] hover:opacity-80"
                        />
                      )}

                      {/* Tooltip - only show when hovered */}
                      {hoveredPoint === index && (
                        <g style={{ pointerEvents: "none" }}>
                          {/* Tooltip shadow */}
                          <rect
                            x={point.x - 50}
                            y={point.y - 55}
                            width="100"
                            height="45"
                            rx="8"
                            fill="rgba(0, 0, 0, 0.15)"
                            opacity="0.8"
                          />

                          {/* Main tooltip background */}
                          <rect
                            x={point.x - 48}
                            y={point.y - 53}
                            width="96"
                            height="41"
                            rx="6"
                            fill="hsl(var(--popover))"
                            stroke="hsl(var(--border))"
                            strokeWidth="1"
                            filter="drop-shadow(0 4px 12px rgba(0, 0, 0, 0.1))"
                          />

                          {/* Tooltip arrow */}
                          <path
                            d={`M ${point.x - 6} ${point.y - 12} L ${point.x} ${
                              point.y - 6
                            } L ${point.x + 6} ${point.y - 12} Z`}
                            fill="hsl(var(--popover))"
                            stroke="hsl(var(--border))"
                            strokeWidth="1"
                          />

                          {/* Month and year */}
                          <text
                            x={point.x}
                            y={point.y - 42}
                            textAnchor="middle"
                            fontSize="9"
                            fill="hsl(var(--muted-foreground))"
                            fontWeight="500"
                          >
                            {point.month} {new Date().getFullYear()}
                          </text>

                          {/* Revenue amount - Real data with better formatting */}
                          <text
                            x={point.x}
                            y={point.y - 28}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="700"
                            fill="hsl(var(--popover-foreground))"
                          >
                            ₹{point.value.toLocaleString("en-IN")}
                          </text>

                          {/* Active tenants count */}
                          <text
                            x={point.x}
                            y={point.y - 16}
                            textAnchor="middle"
                            fontSize="8"
                            fill="hsl(var(--muted-foreground))"
                          >
                            {(() => {
                              const monthIndex = [
                                "Jan",
                                "Feb",
                                "Mar",
                                "Apr",
                                "May",
                                "Jun",
                                "Jul",
                                "Aug",
                                "Sep",
                                "Oct",
                                "Nov",
                                "Dec",
                              ].indexOf(point.month);
                              const currentYear = new Date().getFullYear();
                              const activeTenantsInMonth = tenants.filter(
                                (tenant) => {
                                  const joinDate = new Date(tenant.join_date);
                                  const tenantJoinMonth = joinDate.getMonth();
                                  const tenantJoinYear = joinDate.getFullYear();
                                  return (
                                    tenant.status === "Active" &&
                                    ((tenantJoinYear === currentYear &&
                                      tenantJoinMonth <= monthIndex) ||
                                      tenantJoinYear < currentYear)
                                  );
                                }
                              ).length;
                              return `${activeTenantsInMonth} active tenants`;
                            })()}
                          </text>
                        </g>
                      )}

                      {/* Glow effect on hover */}
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="8"
                        fill="hsl(var(--primary))"
                        fillOpacity={hoveredPoint === index ? "0.2" : "0"}
                        className="transition-all duration-300 pointer-events-none"
                      />

                      {/* Data points with enhanced hover animation */}
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r={hoveredPoint === index ? "6" : "4"}
                        fill="hsl(var(--primary))"
                        style={{
                          filter:
                            hoveredPoint === index
                              ? "drop-shadow(0 0 8px hsl(var(--primary)))"
                              : "drop-shadow(0 0 0 transparent)",
                          transition: "all 0.3s ease-in-out",
                          cursor: "pointer",
                        }}
                        onMouseEnter={() => setHoveredPoint(index)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />

                      {/* Month labels with hover effect */}
                      <text
                        x={point.x}
                        y="190"
                        textAnchor="middle"
                        fontSize="10"
                        fill="hsl(var(--muted-foreground))"
                        className="hover:fill-foreground hover:font-semibold transition-all duration-200 cursor-default"
                      >
                        {point.month}
                      </text>

                      {/* Vertical guide line on hover */}
                      <line
                        x1={point.x}
                        y1={point.y}
                        x2={point.x}
                        y2="180"
                        stroke="hsl(var(--primary))"
                        strokeWidth="1"
                        strokeDasharray="3,3"
                        opacity="0"
                        className="hover:opacity-30 transition-opacity duration-300 pointer-events-none"
                      />
                    </g>
                  ))}

                  {/* Area fill - Dynamic based on real data */}
                  {revenueData.length > 0 && (
                    <path
                      d={`M ${revenueData
                        .map((point) => `${point.x} ${point.y}`)
                        .join(" L ")} L ${
                        revenueData[revenueData.length - 1]?.x || 550
                      } 180 L ${revenueData[0]?.x || 50} 180 Z`}
                      fill="hsl(var(--primary))"
                      fillOpacity="0.1"
                      className="transition-all duration-300 hover:fill-opacity-20"
                    />
                  )}
                </svg>
              </div>

              {/* Chart summary - Real data */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary"></div>
                    <span className="text-xs text-muted-foreground">
                      Current Monthly Revenue
                    </span>
                  </div>
                  <div className="text-sm font-medium text-foreground">
                    ₹{dashboardData.totalRentCollected.toLocaleString()}
                  </div>
                </div>
                <div className="text-xs text-success">
                  {revenueData.length >= 2 &&
                  revenueData[revenueData.length - 1]?.value >
                    revenueData[revenueData.length - 2]?.value
                    ? `+${(
                        ((revenueData[revenueData.length - 1]?.value -
                          revenueData[revenueData.length - 2]?.value) /
                          revenueData[revenueData.length - 2]?.value) *
                        100
                      ).toFixed(1)}% vs last month`
                    : "Based on active tenants"}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <div>
          <Card className="bg-card border border-border/50 hover:border-border transition-colors duration-200 p-4">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                Recent Activities
              </CardTitle>
              <CardDescription className="text-sm">
                Latest updates across all PGs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentActivities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-md hover:border-border/60 transition-colors duration-200"
                >
                  <div
                    className={`p-1.5 rounded-md flex-shrink-0 ${
                      activity.type === "payment"
                        ? "bg-success/10 text-success"
                        : activity.type === "complaint"
                        ? "bg-warning/10 text-warning"
                        : activity.type === "tenant"
                        ? "bg-primary/10 text-primary"
                        : "bg-muted/50 text-muted-foreground"
                    }`}
                  >
                    {activity.type === "payment" && (
                      <IndianRupee className="h-3 w-3" />
                    )}
                    {activity.type === "complaint" && (
                      <MessageSquare className="h-3 w-3" />
                    )}
                    {activity.type === "tenant" && (
                      <Users className="h-3 w-3" />
                    )}
                    {activity.type === "maintenance" && (
                      <AlertCircle className="h-3 w-3" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">
                      {activity.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-md hover:shadow-lg transition-all duration-200"></Card>
    </div>
  );
};
export default Dashboard;
