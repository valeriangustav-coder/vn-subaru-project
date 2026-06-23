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
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, Phone, Mail } from "lucide-react";

export const Route = createFileRoute("/customers")({
  head: () => ({
    meta: [
      { title: "Customers — VN Subaru" },
      { name: "description", content: "Manage VN Subaru garage customers across Tanzania." },
    ],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const { customers, vehicles } = useDb();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q),
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-sm text-muted-foreground">{customers.length} customers registered.</p>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Search by name or phone…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-1 h-4 w-4" /> Add customer</Button>
            </DialogTrigger>
            <NewCustomerDialog onDone={() => setOpen(false)} />
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">All customers</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Vehicles</TableHead>
                <TableHead>Since</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-0.5 text-xs">
                      <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>
                      {c.email && <span className="flex items-center gap-1 text-muted-foreground"><Mail className="h-3 w-3" />{c.email}</span>}
                    </div>
                  </TableCell>
                  <TableCell>{c.city}</TableCell>
                  <TableCell>{vehicles.filter((v) => v.customerId === c.id).length}</TableCell>
                  <TableCell className="text-muted-foreground">{c.createdAt}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost" size="icon"
                      onClick={() => { db.deleteCustomer(c.id); toast.success("Customer removed"); }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">No customers found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function NewCustomerDialog({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "Dar es Salaam" });
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>Add new customer</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <Field label="Full name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Phone"><Input value={form.phone} placeholder="+255 …" onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        <Field label="Email (optional)"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="City"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
      </div>
      <DialogFooter>
        <Button
          onClick={() => {
            if (!form.name || !form.phone) { toast.error("Name and phone are required"); return; }
            db.addCustomer({ name: form.name, phone: form.phone, email: form.email || undefined, city: form.city });
            toast.success("Customer added");
            onDone();
          }}
        >Save customer</Button>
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
