import { useCallback, useState, type ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

export function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)]">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} menuOpen={sidebarOpen} />
        <main className="min-h-[calc(100vh-3.75rem)]">{children}</main>
      </div>
    </div>
  );
}
