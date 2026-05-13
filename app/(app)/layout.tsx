import { Navbar, Sidebar } from "@/components/layout/navbar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:ml-64">
        <main className="pb-20 md:pb-0">{children}</main>
      </div>
      <Navbar />
    </div>
  );
}
