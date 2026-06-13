import { getSession } from "@/lib/session";

export default async function DashboardPage() {
  const session = await getSession();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Bienvenido, {session?.name}
      </p>
      <p className="text-sm text-muted-foreground">
        Tenant: {session?.tenantSlug} | Rol: {session?.role}
      </p>
    </main>
  );
}
