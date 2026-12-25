import { AppleTravellersProvider } from "@/lib/store";
import DashboardShell from "@/components/DashboardShell";

export default function HomePage() {
  return (
    <AppleTravellersProvider>
      <DashboardShell />
    </AppleTravellersProvider>
  );
}
