import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  MapPin,
  Users,
  Bed,
  Phone,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  ArrowRight,
  Filter,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Separator } from "@/components/ui/separator";
import AddPGDialog from "@/components/AddPGDialog";
const Properties = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    propertyType: null as string | null,
    occupancyRange: null as string | null,
    revenueRange: null as string | null,
    amenities: [] as string[],
  });
  const [showFilters, setShowFilters] = useState(false);

  const getOccupancyRate = (occupied: number, total: number) => {
    return Math.round((occupied / total) * 100);
  };

  const getOccupancyColor = (rate: number) => {
    if (rate >= 90) return "text-success";
    if (rate >= 70) return "text-warning";
    return "text-destructive";
  };

  const properties = [
    {
      id: 1,
      name: "Green Valley PG",
      address: "123 Koramangala 5th Block, Bangalore",
      type: "Mixed",
      totalRooms: 25,
      occupiedBeds: 23,
      totalBeds: 30,
      manager: "Rajesh Kumar",
      managerPhone: "+91 98765 43210",
      monthlyRevenue: 45000,
      status: "Active",
      amenities: ["WiFi", "AC", "Parking", "Laundry"],
    },
    {
      id: 2,
      name: "Sunrise Residency",
      address: "456 Whitefield Main Road, Bangalore",
      type: "Boys Only",
      totalRooms: 30,
      occupiedBeds: 28,
      totalBeds: 36,
      manager: "Priya Sharma",
      managerPhone: "+91 87654 32109",
      monthlyRevenue: 52000,
      status: "Active",
      amenities: ["WiFi", "AC", "Gym", "Mess"],
    },
    {
      id: 3,
      name: "City Center PG",
      address: "789 MG Road, Bangalore",
      type: "Girls Only",
      totalRooms: 20,
      occupiedBeds: 15,
      totalBeds: 24,
      manager: "Amit Singh",
      managerPhone: "+91 76543 21098",
      monthlyRevenue: 38000,
      status: "Active",
      amenities: ["WiFi", "Security", "Mess"],
    },
    {
      id: 4,
      name: "Tech Park Homes",
      address: "321 Electronic City, Bangalore",
      type: "Mixed",
      totalRooms: 40,
      occupiedBeds: 35,
      totalBeds: 48,
      manager: "Sunita Reddy",
      managerPhone: "+91 65432 10987",
      monthlyRevenue: 68000,
      status: "Active",
      amenities: ["WiFi", "AC", "Transport", "Gym"],
    },
  ];
  // Enhanced filtering logic
  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.manager.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPropertyType =
      !filters.propertyType || property.type === filters.propertyType;

    const occupancyRate = getOccupancyRate(
      property.occupiedBeds,
      property.totalBeds
    );
    const matchesOccupancy =
      !filters.occupancyRange ||
      (filters.occupancyRange === "high" && occupancyRate >= 90) ||
      (filters.occupancyRange === "medium" &&
        occupancyRate >= 70 &&
        occupancyRate < 90) ||
      (filters.occupancyRange === "low" && occupancyRate < 70);

    const matchesRevenue =
      !filters.revenueRange ||
      (filters.revenueRange === "high" && property.monthlyRevenue >= 60000) ||
      (filters.revenueRange === "medium" &&
        property.monthlyRevenue >= 40000 &&
        property.monthlyRevenue < 60000) ||
      (filters.revenueRange === "low" && property.monthlyRevenue < 40000);

    const matchesAmenities =
      filters.amenities.length === 0 ||
      filters.amenities.every((amenity) =>
        property.amenities.includes(amenity)
      );

    return (
      matchesSearch &&
      matchesPropertyType &&
      matchesOccupancy &&
      matchesRevenue &&
      matchesAmenities
    );
  });

  const clearFilters = () => {
    setFilters({
      propertyType: null,
      occupancyRange: null,
      revenueRange: null,
      amenities: [],
    });
  };

  const hasActiveFilters =
    filters.propertyType ||
    filters.occupancyRange ||
    filters.revenueRange ||
    filters.amenities.length > 0;
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">PG Properties</h1>
          <p className="text-muted-foreground">
            Manage all your PG properties from one place
          </p>
        </div>
        <AddPGDialog />
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search properties, locations, or managers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Popover open={showFilters} onOpenChange={setShowFilters}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={`flex items-center gap-2 ${
                hasActiveFilters ? "border-primary text-primary" : ""
              }`}
            >
              <Filter className="h-4 w-4" />
              Filters
              {hasActiveFilters && (
                <Badge
                  variant="secondary"
                  className="ml-1 h-5 w-5 rounded-full p-0 text-xs"
                >
                  {Object.values(filters).flat().filter(Boolean).length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Filters</h4>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-auto p-1 text-xs"
                  >
                    Clear all
                  </Button>
                )}
              </div>

              <Separator />

              {/* Property Type Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Property Type</label>
                <Select
                  value={filters.propertyType || "all"}
                  onValueChange={(value) =>
                    setFilters((prev) => ({
                      ...prev,
                      propertyType: value === "all" ? null : value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="Boys Only">Boys Only</SelectItem>
                    <SelectItem value="Girls Only">Girls Only</SelectItem>
                    <SelectItem value="Mixed">Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Occupancy Range Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Occupancy Rate</label>
                <Select
                  value={filters.occupancyRange || "all"}
                  onValueChange={(value) =>
                    setFilters((prev) => ({
                      ...prev,
                      occupancyRange: value === "all" ? null : value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All ranges" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All ranges</SelectItem>
                    <SelectItem value="high">High (90%+)</SelectItem>
                    <SelectItem value="medium">Medium (70-89%)</SelectItem>
                    <SelectItem value="low">Low (&lt;70%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Revenue Range Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Monthly Revenue</label>
                <Select
                  value={filters.revenueRange || "all"}
                  onValueChange={(value) =>
                    setFilters((prev) => ({
                      ...prev,
                      revenueRange: value === "all" ? null : value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All ranges" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All ranges</SelectItem>
                    <SelectItem value="high">High (₹60,000+)</SelectItem>
                    <SelectItem value="medium">
                      Medium (₹40,000-₹59,999)
                    </SelectItem>
                    <SelectItem value="low">Low (&lt;₹40,000)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Amenities Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Amenities</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "WiFi",
                    "AC",
                    "Parking",
                    "Laundry",
                    "Gym",
                    "Security",
                    "Mess",
                    "Transport",
                  ].map((amenity) => (
                    <label
                      key={amenity}
                      className="flex items-center space-x-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={filters.amenities.includes(amenity)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFilters((prev) => ({
                              ...prev,
                              amenities: [...prev.amenities, amenity],
                            }));
                          } else {
                            setFilters((prev) => ({
                              ...prev,
                              amenities: prev.amenities.filter(
                                (a) => a !== amenity
                              ),
                            }));
                          }
                        }}
                        className="rounded border-input"
                      />
                      <span>{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProperties.map((property) => {
          const occupancyRate = getOccupancyRate(
            property.occupiedBeds,
            property.totalBeds
          );
          return (
            <Card
              key={property.id}
              className="bg-card border transition-colors hover:border-primary/20"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Building2 className="h-5 w-5 text-primary" />
                      {property.name}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />
                      {property.address}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{property.type}</Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="flex items-center gap-2">
                          <Edit className="h-4 w-4" />
                          Edit Property
                        </DropdownMenuItem>
                        <DropdownMenuItem className="flex items-center gap-2 text-destructive">
                          <Trash2 className="h-4 w-4" />
                          Delete Property
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-foreground">
                      {property.totalRooms}
                    </p>
                    <p className="text-xs text-muted-foreground">Total Rooms</p>
                  </div>
                  <div className="text-center">
                    <p
                      className={`text-2xl font-bold ${getOccupancyColor(
                        occupancyRate
                      )}`}
                    >
                      {occupancyRate}%
                    </p>
                    <p className="text-xs text-muted-foreground">Occupancy</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success">
                      ₹{property.monthlyRevenue.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Monthly Revenue
                    </p>
                  </div>
                </div>

                {/* Bed Info */}
                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bed className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Bed Occupancy</span>
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold text-foreground">
                      {property.occupiedBeds}
                    </span>
                    <span className="text-muted-foreground">
                      /{property.totalBeds} beds
                    </span>
                  </div>
                </div>

                {/* Manager Info */}
                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {property.manager}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Property Manager
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-primary">
                    <Phone className="h-4 w-4" />
                  </Button>
                </div>

                {/* Amenities */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Amenities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1">
                    View Details
                  </Button>
                  <Button className="flex-1 flex items-center gap-2">
                    Enter PG
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary Card */}
      <Card className="bg-primary text-primary-foreground border-0 shadow-lg"></Card>
    </div>
  );
};
export default Properties;
