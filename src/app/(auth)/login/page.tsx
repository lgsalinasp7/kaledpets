export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-card p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold">KaledPets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Inicia sesión en tu cuenta
          </p>
        </div>
        {/* LoginForm se agrega en Plan 07 */}
        <p className="text-center text-sm text-muted-foreground">
          Formulario de login — Plan 07
        </p>
      </div>
    </main>
  );
}
