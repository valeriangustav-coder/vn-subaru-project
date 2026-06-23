import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { db, TZS } from "@/lib/mock-store";
import { useDb } from "@/lib/use-db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — VN Subaru" },
      { name: "description", content: "Spare parts stock and reorder alerts for VN Subaru garage Tanzania." },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  const { parts } = useDb();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const filtered = parts.filter(
    (p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()),
  );
  const value = parts.reduce((s, p) => s + p.stock * p.unitPrice, 0);

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            {parts.length} SKUs · Stock value <span className="text-foreground font-medium">{TZS(value)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Search part or SKU…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-1 h-4 w-4" /> Add part</Button></DialogTrigger>
            <NewPartDialog onDone={() => setOpen(false)} />
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Spare parts</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead><TableHead>Name</TableHead><TableHead>Category</TableHead>
                <TableHead>Stock</TableHead><TableHead>Unit price</TableHead><TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const low = p.stock <= p.reorderLevel;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number" value={p.stock} className="h-8 w-20"
                          onChange={(e) => db.updatePartStock(p.id, Number(e.target.value))}
                        />
                        {low && (
                          <Badge variant="destructive" className="gap-1">
                            <AlertTriangle className="h-3 w-3" /> Low
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{TZS(p.unitPrice)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon"
                        onClick={() => { db.deletePart(p.id); toast.success("Part removed"); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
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

function NewPartDialog({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ sku: "", name: "", category: "Filters", stock: 0, reorderLevel: 5, unitPrice: 0 });
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>Add part</DialogTitle></DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <Field label="SKU"><Input value={f.sku} onChange={(e) => setF({ ...f, sku: e.target.value })} /></Field>
        <Field label="Category"><Input value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></Field>
        <div className="col-span-2"><Field label="Name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field></div>
        <Field label="Stock"><Input type="number" value={f.stock} onChange={(e) => setF({ ...f, stock: Number(e.target.value) })} /></Field>
        <Field label="Reorder level"><Input type="number" value={f.reorderLevel} onChange={(e) => setF({ ...f, reorderLevel: Number(e.target.value) })} /></Field>
        <div className="col-span-2"><Field label="Unit price (TZS)"><Input type="number" value={f.unitPrice} onChange={(e) => setF({ ...f, unitPrice: Number(e.target.value) })} /></Field></div>
      </div>
      <DialogFooter>
        <Button onClick={() => {
          if (!f.sku || !f.name) { toast.error("SKU and name required"); return; }
          db.addPart(f); toast.success("Part added"); onDone();
        }}>Save part</Button>
      </DialogFooter>
    </DialogContent>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
