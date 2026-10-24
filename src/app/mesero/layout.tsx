import AppShell from "@/components/AppShell";

export default function MeseroLayout({ children }: { children: React.ReactNode }) {
  return <AppShell rol="mesero">{children}</AppShell>;
}
