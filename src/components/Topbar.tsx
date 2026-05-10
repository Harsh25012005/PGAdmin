import React from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  User,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  PanelLeftClose,
  PanelLeft,
  Command,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "./theme-toggle";

interface TopbarProps {
  onMenuToggle: () => void;
  sidebarOpen: boolean;
  onSidebarCollapseToggle?: () => void;
  sidebarCollapsed?: boolean;
}

const Topbar: React.FC<TopbarProps> = ({
  onMenuToggle,
  sidebarOpen,
  onSidebarCollapseToggle,
  sidebarCollapsed,
}) => {
  const navigate = useNavigate();

  // Mock unread count - in real app this would come from a context or API
  const unreadCount = 2;

  const handleLogout = () => {
    // Add logout logic here
    navigate("/login");
  };

  return (
    <header className="h-14 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border/40 px-3 flex items-center justify-between sticky top-0 z-40">
      {/* Left side - Controls and Search */}
      <div className="flex items-center gap-3">
        {/* Mobile menu toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuToggle}
          className="lg:hidden h-8 w-8 hover:bg-muted/80"
        >
          {sidebarOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>

        {/* Desktop sidebar collapse toggle */}
        {onSidebarCollapseToggle && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onSidebarCollapseToggle}
            className="hidden lg:flex h-8 w-8 hover:bg-muted/80 text-muted-foreground hover:text-foreground"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        )}

        {/* Enhanced Search bar */}
        <div className="hidden md:flex items-center relative">
          <div className="flex items-center gap-2 bg-muted/40 hover:bg-muted/60 border border-border/50 rounded-xl px-2 py-2 min-w-[320px] max-w-[400px] transition-all duration-200 focus-within:border-primary/50 focus-within:bg-background">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search tenants, rooms, properties..."
              className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-muted-foreground/70"
            />
            <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground/60"></div>
          </div>
        </div>
      </div>

      {/* Right side - Actions and Profile */}
      <div className="flex items-center gap-2">
        {/* Mobile search */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-8 w-8 hover:bg-muted/80"
        >
          <Search className="h-4 w-4" />
        </Button>

        {/* Notifications with indicator */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-8 w-8 hover:bg-muted/80"
          onClick={() => navigate("/notifications")}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center font-medium">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Divider */}
        <div className="w-px h-4 bg-border/60 mx-1" />

        {/* Enhanced Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-8 w-8 rounded-full hover:bg-muted/80"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="/api/placeholder/32/32" />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                  AD
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64"
            align="end"
            forceMount
            sideOffset={8}
          >
            <DropdownMenuLabel className="font-normal p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="/api/placeholder/40/40" />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    AD
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Admin User</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    admin@pgmanager.com
                  </p>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate("/profile")}
              className="cursor-pointer"
            >
              <User className="mr-3 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigate("/settings")}
              className="cursor-pointer"
            >
              <Settings className="mr-3 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="mr-3 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Topbar;
