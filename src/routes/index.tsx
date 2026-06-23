import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useDb } from "@/lib/use-db";
import { TZS, invoiceTotals } from "@/lib/mock-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, ArrowUpRight, Package, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — VN Subaru Garage" },
      {
        name: "description",
        content:
          "VN Subaru Tanzania workshop dashboard — orders, revenue, inventory and recent invoices at a glance.",
      },
    ],
  }),
  component: Dashboard,
});

const RANGES = ["Today", "12 M", "6 M", "3 M"] as const;
type Range = (typeof RANGES)[number];

function Dashboard() {
  const { customers, parts, invoices } = useDb();

  const ordersCount = invoices.length;
  const revenue = invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + invoiceTotals(i).total, 0);
  const dueInvoices = invoices.filter(
    (i) => i.status === "issued" || i.status === "overdue",
  );
  const dueAmount = dueInvoices.reduce(
    (s, i) => s + invoiceTotals(i).total,
    0,
  );

  const seriesData = useMemo(() => {
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    // Deterministic synthetic series seeded by counts so UI feels alive.
    const base = Math.max(8, ordersCount * 2);
    return months.map((m, i) => {
      const wave = Math.sin(i / 1.6) * 120;
      return {
        month: m,
        service: Math.round(420 + wave + (i * 18) + base),
        parts: Math.round(520 + Math.cos(i / 1.4) * 140 + (i * 12)),
        due: Math.round(220 + Math.abs(Math.sin(i / 2)) * 380 + (i % 4) * 35),
        target: 800,
      };
    });
  }, [ordersCount]);

  const lowStock = parts.filter((p) => p.stock <= p.reorderLevel);
  const totalStock = parts.reduce((s, p) => s + p.stock, 0);

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Welcome header */}
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Welcome back, <span className="text-primary">Admin</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Your current workshop summary and activity · Dar es Salaam
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/invoices">View invoices</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/customers">
              New customer <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Summary + Due Summary */}
      <section className="grid gap-5 lg:grid-cols-2">
        <SummaryCard
          title="Summary"
          chart={
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={seriesData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 0% / 0.06)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} stroke="currentColor" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="currentColor" />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="service" name="Service" stroke="var(--chart-1)" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="parts" name="Parts" stroke="var(--chart-2)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          }
          metrics={[
            { label: "Orders", value: ordersCount.toString(), delta: "+26%" },
            { label: "Revenue", value: TZS(revenue), delta: "+26%" },
          ]}
        />

        <SummaryCard
          title="Due Summary"
          chart={
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={seriesData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 0% / 0.06)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} stroke="currentColor" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="currentColor" />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="due" name="Due (TZS k)" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          }
          metrics={[
            { label: "Due Orders", value: dueInvoices.length.toString() },
            { label: "Due Amount", value: TZS(dueAmount) },
          ]}
        />
      </section>

      {/* Top Selling / Low Stock + Recent Orders */}
      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="card-soft border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Top Selling & Low Stock Products</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-primary">
              <Link to="/inventory">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <MiniStat label="Available stock" value={totalStock.toString()} />
              <MiniStat label="Total sales" value={ordersCount.toString()} />
              <MiniStat label="Inventory value" value={TZS(parts.reduce((s, p) => s + p.unitPrice * p.stock, 0))} small />
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Part</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                    <th className="px-3 py-2 text-right font-medium">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {parts.slice(0, 5).map((p) => {
                    const low = p.stock <= p.reorderLevel;
                    return (
                      <tr key={p.id} className="border-t border-border">
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                              <Package className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="font-medium leading-tight">{p.name}</div>
                              <div className="text-xs text-muted-foreground">{p.sku}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          {low ? (
                            <Badge variant="destructive">Low · {p.stock}</Badge>
                          ) : (
                            <Badge variant="secondary">In stock · {p.stock}</Badge>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right font-medium">{TZS(p.unitPrice)}</td>
                      </tr>
                    );
                  })}
                  {parts.length === 0 && (
                    <tr><td colSpan={3} className="px-3 py-6 text-center text-sm text-muted-foreground">No parts yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {lowStock.length > 0 && (
              <p className="text-xs text-warning-foreground/80">
                <span className="font-medium text-warning">{lowStock.length}</span> item(s) below reorder level.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="card-soft border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-primary">
              <Link to="/invoices">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {invoices.slice(0, 6).map((inv) => {
              const c = customers.find((x) => x.id === inv.customerId);
              const total = invoiceTotals(inv).total;
              return (
                <div key={inv.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{c?.name ?? "Unknown customer"}</div>
                    <div className="text-xs text-muted-foreground">
                      {inv.number} · {TZS(total)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={inv.status} />
                    <Button asChild variant="ghost" size="sm" className="text-primary">
                      <Link to="/invoices">
                        <Eye className="mr-1 h-3.5 w-3.5" /> View
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
            {invoices.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No invoices yet. Create one from the Invoices page.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function SummaryCard({
  title,
  chart,
  metrics,
}: {
  title: string;
  chart: React.ReactNode;
  metrics: { label: string; value: string; delta?: string }[];
}) {
  const [range, setRange] = useState<Range>("12 M");
  return (
    <Card className="card-soft border-0 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <div className="flex gap-1 rounded-full border border-border bg-muted/60 p-0.5">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                range === r
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid grid-cols-2 gap-4">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{m.label}</span>
                {m.delta && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-1.5 py-0.5 text-[10px] font-medium text-success">
                    <TrendingUp className="h-3 w-3" /> {m.delta}
                  </span>
                )}
              </div>
              <div className="mt-1 text-xl font-semibold tracking-tight">{m.value}</div>
            </div>
          ))}
        </div>
        {chart}
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`mt-1 font-semibold tracking-tight ${small ? "text-sm" : "text-lg"}`}>{value}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { className: string; label: string }> = {
    draft:   { className: "bg-muted text-muted-foreground", label: "Draft" },
    issued:  { className: "bg-primary/10 text-primary",     label: "Issued" },
    paid:    { className: "bg-success/15 text-success",     label: "Paid" },
    overdue: { className: "bg-destructive/15 text-destructive", label: "Unpaid" },
  };
  const cfg = map[status] ?? { className: "bg-muted text-muted-foreground", label: status };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}
