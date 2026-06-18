import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import {
  LayoutDashboard,
  Users,
  Book,
  UserPlus,
  FolderOpen,
  Settings,
  Menu,
  LogOut,
  ListPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/membres", label: "Membres", icon: Users },
  { href: "/journal", label: "Journal", icon: Book },
  { href: "/amis", label: "Amis", icon: UserPlus },
  { href: "/dossiers", label: "Dossiers", icon: FolderOpen },
  { href: "/champs", label: "Champs perso", icon: ListPlus },
  { href: "/parametres", label: "Paramètres", icon: Settings },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: user } = useGetMe();
  const logout = useLogout();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        localStorage.removeItem("plural_token");
        queryClient.clear();
        setLocation("/login");
      },
      onError: () => {
        localStorage.removeItem("plural_token");
        queryClient.clear();
        setLocation("/login");
      }
    });
  };

  const NavLinks = () => (
    <div className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
        return (
          <Link key={item.href} href={item.href}>
            <span
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary/20 text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-sidebar border-r border-sidebar-border">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-tight text-primary-foreground">
            {user?.systemName || "Notre Système"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Gérer votre espace</p>
        </div>
        <div className="flex-1 px-3 overflow-y-auto">
          <NavLinks />
        </div>
        <div className="p-4 border-t border-sidebar-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground" onClick={handleLogout}>
            <LogOut className="w-5 h-5 mr-3" />
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Mobile Header & Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden h-14 border-b border-border bg-sidebar flex items-center justify-between px-4 sticky top-0 z-10">
          <h1 className="font-semibold text-primary-foreground truncate">
            {user?.systemName || "Notre Système"}
          </h1>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-sidebar border-sidebar-border p-0 flex flex-col">
              <div className="p-6">
                <h1 className="text-xl font-bold tracking-tight text-primary-foreground">
                  {user?.systemName || "Notre Système"}
                </h1>
              </div>
              <div className="flex-1 px-3 overflow-y-auto">
                <NavLinks />
              </div>
              <div className="p-4 border-t border-sidebar-border">
                <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground" onClick={handleLogout}>
                  <LogOut className="w-5 h-5 mr-3" />
                  Déconnexion
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
