export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "RECEPCION"
  | "VETERINARIO"
  | "GROOMER";

export type Species = "PERRO" | "GATO" | "AVE" | "CONEJO" | "OTRO";

export type PetSize = "PEQUENO" | "MEDIANO" | "GRANDE" | "EXTRA_GRANDE";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
  tenantId: string;
  tenantSlug: string;
}
