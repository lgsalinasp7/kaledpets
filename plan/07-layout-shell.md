# Plan 07 — Layout Shell (Sidebar + Header)
> Project: KaledPets | Agent: Dev | Sprint: 0
> Requires: Plans 04 + 05 (auth + middleware done), seed (Plan 06) for testing
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Build the authenticated app shell: sidebar navigation + top header. This is the main layout wrapper for all tenant-scoped pages. Must be dark by default, use the KaledPets purple brand (#534AB7), and be responsive (collapsible sidebar on mobile).

## Context
- Brand primary: `#534ab7` (purple)
- Default mode: dark
- Sidebar nav items: Dashboard, Mascotas, Visitas, Guardería, Agenda, Recordatorios, Catálogo, Configuración
- SUPER_ADMIN only: Panel Admin
- Header shows: tenant name, user name, logout button
- Uses shadcn/ui components (installed in Plan 01)
- No `forwardRef`, no `import * as React`, no `any`

---

## Step 1: Create nav config `src/lib/nav-config.ts`

```typescript
export interface NavItem {
  label: string;
  href: string;
  icon: string; // lucide icon name
  roles?: string[]; // if undefined, all roles can see it
}

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Mascotas", href: "/mascotas", icon: "PawPrint" },
  { label: "Visitas", href: "/visitas", icon: "Stethoscope" },
  { label: "Guardería", href: "/guarderia", icon: "Home" },
  { label: "Agenda", href: "/agenda", icon: "CalendarDays" },
  { label: "Recordatorios", href: "/recordatorios", icon: "Bell" },
  {
    label: "Catálogo",
    href: "/catalogo",
    icon: "BookOpen",
    roles: ["ADMIN", "SUPER_ADMIN"],
  },
  {
    label: "Configuración",
    href: "/configuracion",
    icon: "Settings",
    roles: ["ADMIN", "SUPER_ADMIN"],
  },
];

export const adminNavItems: NavItem[] = [
  { label: "Panel Admin", href: "/admin", icon: "ShieldCheck" },
];
```

---

## Step 2: Install lucide-react

```powershell
npm install lucide-react
```

---

## Step 3: Create `src/components/layout/sidebar-nav.tsx`

```typescript
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PawPrint,
  Stethoscope,
  Home,
  CalendarDays,
  Bell,
  BookOpen,
  Settings,
  ShieldCheck,
  LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { NavItem } from "@/lib/nav-config";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  PawPrint,
  Stethoscope,
  Home,
  CalendarDays,
  Bell,
  BookOpen,
  Settings,
  ShieldCheck,
};

interface SidebarNavProps {
  items: NavItem[];
  onNavigate?: () => void;
}

export function SidebarNav({ items, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-2">
      {items.map((item) => {
        const Icon = iconMap[item.icon] ?? LayoutDashboard;
        const isActive =
          pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
```

---

## Step 4: Create `src/components/layout/sidebar.tsx`

```typescript
import Link from "next/link";
import { navItems, adminNavItems } from "@/lib/nav-config";
import { SidebarNav } from "./sidebar-nav";
import type { Role } from "@/types";

interface SidebarProps {
  role: Role;
  tenantName: string;
  onNavigate?: () => void;
}

export function Sidebar({ role, tenantName, onNavigate }: SidebarProps) {
  const filteredItems = navItems.filter(
    (item) => !item.roles || item.roles.includes(role)
  );

  const showAdminItems = role === "SUPER_ADMIN";

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
      {/* Logo / Brand */}
      <div className="flex h-14 items-center border-b border-border px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <span className="text-xs font-bold text-primary-foreground">K</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-semibold">KaledPets</span>
            <span className="text-xs text-muted-foreground truncate max-w-[120px]">
              {tenantName}
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-3">
        <SidebarNav items={filteredItems} onNavigate={onNavigate} />

        {showAdminItems && (
          <>
            <div className="mx-4 my-3 border-t border-border" />
            <SidebarNav items={adminNavItems} onNavigate={onNavigate} />
          </>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-3">
        <p className="text-xs text-muted-foreground text-center">
          KaledPets v0.1.0
        </p>
      </div>
    </aside>
  );
}
```

---

## Step 5: Create `src/components/layout/header.tsx`

```typescript
import { LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { SessionPayload } from "@/types";

interface HeaderProps {
  session: SessionPayload;
  onMenuClick: () => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0] ?? "")
    .join("")
    .toUpperCase();
}

export function Header({ session, onMenuClick }: HeaderProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>

      {/* Spacer for desktop */}
      <div className="hidden md:block" />

      {/* User menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center gap-2 px-2">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {getInitials(session.name)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-sm font-medium leading-none">
                {session.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {session.role}
              </span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="font-normal">
            <p className="text-sm font-medium">{session.name}</p>
            <p className="text-xs text-muted-foreground">{session.email}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <LogoutItem />
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

// Separate client component for logout action
```

---

## Step 6: Create `src/components/layout/logout-button.tsx`

```typescript
"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { tenantFetch } from "@/lib/tenant-fetch";

export function LogoutItem() {
  const router = useRouter();

  async function handleLogout() {
    await tenantFetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
      <LogOut className="mr-2 h-4 w-4" />
      <span>Cerrar sesión</span>
    </DropdownMenuItem>
  );
}
```

---

## Step 7: Create `src/components/layout/app-shell.tsx`

This is the main shell — combines sidebar + header + mobile overlay.

```typescript
"use client";

import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import type { SessionPayload } from "@/types";

interface AppShellProps {
  session: SessionPayload;
  tenantName: string;
  children: React.ReactNode;
}

export function AppShell({ session, tenantName, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:shrink-0">
        <Sidebar role={session.role} tenantName={tenantName} />
      </div>

      {/* Mobile sidebar (Sheet) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <Sidebar
            role={session.role}
            tenantName={tenantName}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          session={session}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-y-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

---

## Step 8: Update `src/app/(tenant)/layout.tsx`

Replace the placeholder from Plan 05 with the full shell:

```typescript
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/layout/app-shell";
import prisma from "@/lib/prisma";

export default async function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Fetch tenant name for the sidebar
  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
    select: { name: true },
  });

  const tenantName = tenant?.name ?? session.tenantSlug;

  return (
    <AppShell session={session} tenantName={tenantName}>
      {children}
    </AppShell>
  );
}
```

---

## Step 9: Create login page with form `src/app/(auth)/login/page.tsx`

Replace the placeholder from Plan 05:

```typescript
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-border bg-card p-8 shadow-lg">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <span className="text-lg font-bold text-primary-foreground">K</span>
          </div>
          <h1 className="text-2xl font-bold">KaledPets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ingresa a tu cuenta
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
```

---

## Step 10: Create `src/components/auth/login-form.tsx`

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tenantFetch } from "@/lib/tenant-fetch";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const email = data.get("email") as string;
    const password = data.get("password") as string;

    // Extract tenant slug from subdomain
    const hostname = window.location.hostname;
    const parts = hostname.split(".");
    const tenantSlug = parts.length > 1 ? (parts[0] ?? "demo") : "demo";

    try {
      const res = await tenantFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, tenantSlug }),
      });

      const json = await res.json() as { success: boolean; error?: string };

      if (!json.success) {
        setError(json.error ?? "Error al iniciar sesión");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="admin@demo.kaledpets.com"
          required
          autoComplete="email"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>

      <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={loading}>
        {loading ? "Ingresando..." : "Ingresar"}
      </Button>
    </form>
  );
}
```

---

## Step 11: Run build verification

```powershell
npm run build
npm run type-check
```

Both must pass. Common errors:
- `Module not found: lucide-react` → run `npm install lucide-react`
- `Cannot find module @/components/auth/login-form` → verify file path
- `Header component uses server + client` → verify `LogoutItem` is in a separate `"use client"` file

---

## Step 12: Manual end-to-end test

1. Start dev server: `npm run dev`
2. Go to `http://demo.localhost:3000/dashboard`
3. Should redirect to `http://demo.localhost:3000/login`
4. Login with `admin@demo.kaledpets.com` / `KaledPets2026!`
5. Should redirect to `/dashboard`
6. Sidebar shows nav items
7. Header shows "Admin Demo" with role "ADMIN"
8. Logout button works (redirects back to login)

---

## Step 13: Commit

```powershell
git add src/components/ src/app/ src/lib/nav-config.ts
git commit -m "feat: layout shell con sidebar + header + login form

AppShell: sidebar (desktop) + Sheet (mobile) + header
SidebarNav: active state, role-filtered items, lucide icons  
Header: user avatar, dropdown con logout
LoginForm: email/password form con error handling
TenantLayout: server component con session check + tenant name

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Files Created/Modified Summary

| File | Action |
|---|---|
| `src/lib/nav-config.ts` | Created |
| `src/components/layout/sidebar-nav.tsx` | Created |
| `src/components/layout/sidebar.tsx` | Created |
| `src/components/layout/header.tsx` | Created |
| `src/components/layout/logout-button.tsx` | Created |
| `src/components/layout/app-shell.tsx` | Created |
| `src/components/auth/login-form.tsx` | Created |
| `src/app/(auth)/login/page.tsx` | Replaced |
| `src/app/(tenant)/layout.tsx` | Replaced |
| `src/app/(tenant)/dashboard/page.tsx` | Updated |

---

## Verification Checklist

- [ ] `npm run build` → 0 errors
- [ ] `npm run type-check` → 0 errors
- [ ] `/dashboard` redirects to `/login` when not authenticated
- [ ] Login with demo credentials → redirects to `/dashboard`
- [ ] Dashboard shows sidebar with 8 nav items
- [ ] Header shows user name and role
- [ ] Logout clears session and redirects to `/login`
- [ ] Mobile: hamburger button visible, Sheet opens sidebar
- [ ] No `any`, no `forwardRef`, no `import * as React`

---

## Report to PO

1. `npm run build` result
2. `npm run type-check` result
3. E2E test result (login → dashboard → logout)
4. Screenshot description of dashboard layout
5. Any components that couldn't be implemented as specified
