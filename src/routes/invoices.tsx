import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { db, TZS, invoiceTotals, type InvoiceItem } from "@/lib/mock-store";
import { useDb } from "@/lib/use-db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, Check } from "lucide-react";
import { StatusBadge } from "./index";

export const Route = createFileRoute("/invoices")({
  head: () => ({
    meta: [
      { title: "Invoices — VN Subaru" },
      { name: "description", content: "Create and manage Tanzanian Shilling invoices with 18% VAT for VN Subaru garage." },
    ],
  }),
  component: InvoicesPage,
});

function InvoicesPage() {
  const { invoices, customers, vehicles } = useDb();
  const [open, setOpen] = useState(false);

  const totals = invoices.reduce(
    (acc, i) => {
      const t = invoiceTotals(i).total;
      if (i.status === "paid") acc.paid += t;
      else acc.outstanding += t;
      return acc;
    },
    { paid: 0, outstanding: 0 },
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Paid <span className="text-success font-medium">{TZS(totals.paid)}</span> · Outstanding{" "}
            <span className="text-warning font-medium">{TZS(totals.outstanding)}</span> · VAT 18%
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-1 h-4 w-4" /> New invoice</Button></DialogTrigger>
          <NewInvoiceDialog onDone={() => setOpen(false)} />
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">All invoices</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Number</TableHead><TableHead>Customer</TableHead><TableHead>Vehicle</TableHead>
                <TableHead>Issued</TableHead><TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead><TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => {
                const c = customers.find((x) => x.id === inv.customerId);
                const v = vehicles.find((x) => x.id === inv.vehicleId);
                const t = invoiceTotals(inv);
                return (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-xs">{inv.number}</TableCell>
                    <TableCell>{c?.name ?? "—"}</TableCell>
                    <TableCell>{v?.plate ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{inv.issuedAt}</TableCell>
                    <TableCell><StatusBadge status={inv.status} /></TableCell>
                    <TableCell className="text-right font-medium">{TZS(t.total)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {inv.status !== "paid" && (
                          <Button size="icon" variant="ghost"
                            onClick={() => { db.setInvoiceStatus(inv.id, "paid"); toast.success("Marked as paid"); }}
                            title="Mark paid">
                            <Check className="h-4 w-4 text-success" />
                          </Button>
                        )}
                        <Button size="icon" variant="ghost"
                          onClick={() => { db.deleteInvoice(inv.id); toast.success("Invoice deleted"); }}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function NewInvoiceDialog({ onDone }: { onDone: () => void }) {
  const { customers, vehicles } = useDb();
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [vehicleId, setVehicleId] = useState<string>("");
  const [items, setItems] = useState<InvoiceItem[]>([{ description: "Labour", qty: 1, unitPrice: 50000 }]);
  const customerVehicles = vehicles.filter((v) => v.customerId === customerId);

  const subtotal = items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const vat = subtotal * 0.18;

  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader><DialogTitle>Create invoice</DialogTitle></DialogHeader>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Customer</Label>
            <Select value={customerId} onValueChange={(v) => { setCustomerId(v); setVehicleId(""); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Vehicle (optional)</Label>
            <Select value={vehicleId || "none"} onValueChange={(v) => setVehicleId(v === "none" ? "" : v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— None —</SelectItem>
                {customerVehicles.map((v) => <SelectItem key={v.id} value={v.id}>{v.plate} · {v.model}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2 rounded-md border border-border p-3">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Line items</Label>
          {items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2">
              <Input className="col-span-7" placeholder="Description" value={it.description}
                onChange={(e) => setItems(items.map((x, i) => i === idx ? { ...x, description: e.target.value } : x))} />
              <Input className="col-span-2" type="number" min={1} value={it.qty}
                onChange={(e) => setItems(items.map((x, i) => i === idx ? { ...x, qty: Number(e.target.value) } : x))} />
              <Input className="col-span-2" type="number" value={it.unitPrice}
                onChange={(e) => setItems(items.map((x, i) => i === idx ? { ...x, unitPrice: Number(e.target.value) } : x))} />
              <Button className="col-span-1" variant="ghost" size="icon"
                onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => setItems([...items, { description: "", qty: 1, unitPrice: 0 }])}>
            <Plus className="mr-1 h-4 w-4" /> Add line
          </Button>
        </div>

        <div className="space-y-1 rounded-md bg-secondary/40 p-3 text-sm">
          <Row label="Subtotal" value={TZS(subtotal)} />
          <Row label="VAT 18%" value={TZS(vat)} />
          <Row label="Total" value={TZS(subtotal + vat)} bold />
        </div>
      </div>
      <DialogFooter>
        <Button onClick={() => {
          if (!customerId || items.length === 0) { toast.error("Customer and items required"); return; }
          db.addInvoice({
            customerId, vehicleId: vehicleId || undefined, items,
            vatRate: 0.18, status: "issued", issuedAt: new Date().toISOString().slice(0, 10),
          });
          toast.success("Invoice created"); onDone();
        }}>Issue invoice</Button>
      </DialogFooter>
    </DialogContent>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "border-t border-border pt-1 text-base font-bold" : ""}`}>
      <span className="text-muted-foreground">{label}</span><span>{value}</span>
    </div>
  );
}
