import { useEffect, useState } from "react";
import { db } from "./mock-store";

// Subscribes to the mock DB and re-renders on change.
export function useDb() {
  const [snapshot, setSnapshot] = useState(() => db.all());
  useEffect(() => {
    const handler = () => setSnapshot(db.all());
    window.addEventListener("vn-db-change", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("vn-db-change", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);
  return snapshot;
}

export type UserRole = "admin" | "mechanic" | "accountant";
const ROLE_KEY = "vn-subaru-role";

export function getRole(): UserRole {
  if (typeof window === "undefined") return "admin";
  return ((window.localStorage.getItem(ROLE_KEY) as UserRole | null) ?? "admin");
}
export function setRole(r: UserRole) {
  window.localStorage.setItem(ROLE_KEY, r);
  window.dispatchEvent(new Event("vn-role-change"));
}
export function useRole(): [UserRole, (r: UserRole) => void] {
  const [role, set] = useState<UserRole>(() => getRole());
  useEffect(() => {
    const h = () => set(getRole());
    window.addEventListener("vn-role-change", h);
    return () => window.removeEventListener("vn-role-change", h);
  }, []);
  return [role, setRole];
}
