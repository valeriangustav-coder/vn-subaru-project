import { SidebarTrigger } from "@/components/ui/sidebar";
import { useRole, type UserRole } from "@/lib/use-db";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

export function TopBar() {
  const [role, setRole] = useRole();
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger />
      <Badge variant="outline" className="hidden gap-1 border-border text-muted-foreground sm:inline-flex">
        <MapPin className="h-3 w-3" /> Dar es Salaam, Tanzania
      </Badge>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs text-muted-foreground sm:inline">Signed in as</span>
        <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
          <SelectTrigger className="h-8 w-[150px] bg-card capitalize">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Admin / Owner</SelectItem>
            <SelectItem value="mechanic">Mechanic</SelectItem>
            <SelectItem value="accountant">Accountant</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </header>
  );
}
