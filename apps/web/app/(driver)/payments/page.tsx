export default function DriverPaymentsPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold">Payments</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        MVP payment simulation is exposed via <code>/api/violations/:id/pay</code>.
      </p>
    </main>
  );
}

