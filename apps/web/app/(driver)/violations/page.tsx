export default function DriverViolationsPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">My Violations</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This page will call <code>/api/violations</code> and render cards.
      </p>
    </main>
  );
}

