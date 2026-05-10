import React from "react";
import { Outlet, useLocation, NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Home,
  Users,
  IndianRupee,
  UtensilsCrossed,
  MessageSquare,
  UserCheck,
  LogOut,
  ChevronLeft,
} from "lucide-react";
import { useState } from "react";
import Topbar from "./Topbar";

const Layout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    // { name: "PG Properties", href: "/properties", icon: Building2 },
    { name: "Rooms & Beds", href: "/rooms", icon: Home },
    { name: "Tenants", href: "/tenants", icon: Users },
    { name: "Rent", href: "/rent", icon: IndianRupee },
    { name: "Meals", href: "/meals", icon: UtensilsCrossed },
    { name: "Complaints", href: "/complaints", icon: MessageSquare },
    { name: "Staff", href: "/staff", icon: UserCheck },
    // { name: "Reports", href: "/reports", icon: BarChart3 },
    // { name: "Notifications", href: "/notifications", icon: Bell },
    // { name: "Settings", href: "/settings", icon: Settings },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="max-h-screen bg-background flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed lg:static inset-y-0 left-0 z-50 bg-sidebar border-r border-sidebar-border
        transform transition-all duration-300 ease-in-out lg:transform-none
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        ${sidebarCollapsed ? "lg:w-14" : "lg:w-56"}
        w-56 h-screen max-h-screen overflow-hidden
      `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-3 pl-2 border-b border-sidebar-border/50">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center">
                <img
                  src="/rento-logo.svg"
                  alt="Rento Logo"
                  className="h-7 w-7"
                />
              </div>
              {!sidebarCollapsed && (
                <h1 className="text-xl font-semibold text-sidebar-foreground text-nowrap font-['Lexend']">
                  Rento
                </h1>
              )}
            </div>
          </div>

          {/* Menu Section */}
          <div className="flex-1 p-0">
            {!sidebarCollapsed && <div className=""></div>}

            <nav className="space-y-1">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-3 text-sm font-medium transition-all duration-200 group relative
                    ${isActive(item.href)
                      ? "text-primary bg-primary/10 border-r-2 border-primary"
                      : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                  title={sidebarCollapsed ? item.name : ""}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                  {sidebarCollapsed && (
                    <div className="absolute left-full ml-3 px-3 py-2 bg-popover text-popover-foreground text-sm rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 border border-border">
                      {item.name}
                    </div>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Bottom Section */}
          <div className="p-0 border-t border-sidebar-border/30">
            {/* Search */}
            {/* User Profile / Sign Out */}
            <div
              className={`flex items-center gap-3 px-3 py-3 text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer${sidebarCollapsed ? "justify-center" : ""
                }`}
              onClick={() => (window.location.href = "/")}
              title={sidebarCollapsed ? "Sign out" : ""}
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <div className="flex-1">
                  <span className="text-sm font-medium">Sign out</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 flex flex-col">
        {/* Topbar */}
        <Topbar
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
          onSidebarCollapseToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          sidebarCollapsed={sidebarCollapsed}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
