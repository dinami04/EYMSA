import { Link, useLocation } from "wouter";
import { useUser, useClerk } from "@clerk/react";
import { LayoutDashboard, FileText, Users, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useGetMe } from "@workspace/api-client-react";

export function Sidebar() {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { data: user } = useGetMe();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/fichas", label: "Fichas Técnicas", icon: FileText },
  ];

  if (user?.role === "admin") {
    navItems.push({ href: "/users", label: "Usuarios", icon: Users });
  }

  const NavLinks = () => (
    <div className="flex flex-col gap-2">
      {navItems.map((item) => {
        const isActive = location === item.href || location.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? "secondary" : "ghost"}
              className="w-full justify-start gap-3"
              data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Button>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="EYMSA Logo" className="h-8 w-8 bg-white rounded-md p-1" />
          <span className="font-bold text-lg">EYMSA</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-sidebar text-sidebar-foreground border-sidebar-border p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-8">
              <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="EYMSA Logo" className="h-8 w-8 bg-white rounded-md p-1" />
              <span className="font-bold text-xl">EYMSA</span>
            </div>
            <nav className="flex-1">
              <NavLinks />
            </nav>
            <div className="mt-auto pt-8 border-t border-sidebar-border">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                onClick={() => signOut()}
                data-testid="btn-logout-mobile"
              >
                <LogOut className="h-5 w-5" />
                Cerrar Sesión
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border p-6">
        <div className="flex items-center gap-3 mb-8">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="EYMSA Logo" className="h-10 w-10 bg-white rounded-md p-1.5 shadow-sm" />
          <div>
            <span className="font-bold text-xl block">EYMSA</span>
            <span className="text-xs text-sidebar-foreground/70 uppercase tracking-wider">Fichas Técnicas</span>
          </div>
        </div>

        <nav className="flex-1 py-4">
          <div className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = location === item.href || location.startsWith(`${item.href}/`);
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start gap-3 text-base font-medium h-12 ${
                      isActive 
                        ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    }`}
                    data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-sidebar-border">
          <div className="mb-4 px-3">
            <p className="text-sm font-medium text-sidebar-foreground">{user?.name}</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">{user?.email}</p>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={() => signOut()}
            data-testid="btn-logout"
          >
            <LogOut className="h-5 w-5" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>
    </>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden h-screen">
        <div className="flex-1 overflow-auto bg-slate-50/50 p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}