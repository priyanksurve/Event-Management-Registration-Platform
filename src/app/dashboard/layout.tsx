import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const org = await getCurrentOrganization();
  if (!org) {
    redirect("/login");
  }

  return <DashboardShell organization={org}>{children}</DashboardShell>;
}
