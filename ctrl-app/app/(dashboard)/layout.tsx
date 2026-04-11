import SessionWrapper from "@/components/layout/SessionWrapper";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionWrapper>
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Topbar />
          <main style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
            {children}
          </main>
        </div>
      </div>
    </SessionWrapper>
  );
}
