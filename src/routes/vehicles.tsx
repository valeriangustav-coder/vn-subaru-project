import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { db } from "@/lib/mock-store";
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
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/vehicles")({
  head: () => ({
    meta: [
      { title: "Vehicles — VN Subaru" },
      { name: "description", content: "All Subaru vehicles registered at VN Subaru Tanzania." },
    ],
  }),
  component: VehiclesPage,
});

function VehiclesPage() {
  const { vehicles, customers } = useDb();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const filtered = vehicles.filter((v) =>
    [v.plate, v.model, v.vin ?? ""].some((s) => s.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vehicles</h1>
          <p className="text-sm text-muted-foreground">{vehicles.length} Subarus in the system.</p>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Search plate, model, VIN…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-1 h-4 w-4" /> Add vehicle</Button></DialogTrigger>
            <NewVehicleDialog onDone={() => setOpen(false)} />
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Fleet</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plate</TableHead><TableHead>Model</TableHead>
                <TableHead>Year</TableHead><TableHead>Mileage</TableHead>
                <TableHead>Owner</TableHead><TableHead>Color</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((v) => {
                const owner = customers.find((c) => c.id === v.customerId);
                return (
                  <TableRow key={v.id}>
                    <TableCell><Badge variant="outline" className="font-mono">{v.plate}</Badge></TableCell>
                    <TableCell className="font-medium">{v.model}</TableCell>
                    <TableCell>{v.year}</TableCell>
                    <TableCell>{v.mileage.toLocaleString()} km</TableCell>
                    <TableCell>{owner?.name ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{v.color ?? "—"}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon"
                        onClick={() => { db.deleteVehicle(v.id); toast.success("Vehicle removed"); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">No vehicles found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function NewVehicleDialog({ onDone }: { onDone: () => void }) {
  const { customers } = useDb();
  const [f, setF] = useState({
    customerId: customers[0]?.id ?? "",
    plate: "T ", model: "Subaru Forester", year: 2020, mileage: 0, color: "", vin: "",
  });
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>Add vehicle</DialogTitle></DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Owner</Label>
          <Select value={f.customerId} onValueChange={(v) => setF({ ...f, customerId: v })}>
            <SelectTrigger><SelectValue placeholder="Select owner" /></SelectTrigger>
            <SelectContent>
              {customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Field label="Plate"><Input value={f.plate} onChange={(e) => setF({ ...f, plate: e.target.value })} /></Field>
        <Field label="Model"><Input value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })} /></Field>
        <Field label="Year"><Input type="number" value={f.year} onChange={(e) => setF({ ...f, year: Number(e.target.value) })} /></Field>
        <Field label="Mileage (km)"><Input type="number" value={f.mileage} onChange={(e) => setF({ ...f, mileage: Number(e.target.value) })} /></Field>
        <Field label="Color"><Input value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })} /></Field>
        <Field label="VIN"><Input value={f.vin} onChange={(e) => setF({ ...f, vin: e.target.value })} /></Field>
      </div>
      <DialogFooter>
        <Button onClick={() => {
          if (!f.plate || !f.customerId) { toast.error("Plate and owner required"); return; }
          db.addVehicle({ ...f, color: f.color || undefined, vin: f.vin || undefined });
          toast.success("Vehicle added");
          onDone();
        }}>Save vehicle</Button>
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
