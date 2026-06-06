// School-wide announcements store. LocalStorage-backed for the demo.
import { useEffect, useState, useCallback } from "react";

export type AnnouncementCategory =
  | "general"
  | "academic"
  | "event"
  | "finance"
  | "urgent";

export type AnnouncementAudience =
  | "all"
  | "student"
  | "faculty"
  | "registrar"
  | "finance"
  | "admin";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  audience: AnnouncementAudience;
  pinned: boolean;
  authorName: string;
  authorRole: string;
  createdAt: number;
}

const KEY = "bwest:announcements";
const EVENT = "bwest:announcements-changed";

const SEED: Announcement[] = [
  {
    id: "a-1",
    title: "Midterm Examination Schedule Released",
    body: "Midterm exams will run from Oct 14–18. Check your Schedule page for room assignments. Bring your school ID and any required materials.",
    category: "academic",
    audience: "all",
    pinned: true,
    authorName: "Registrar Office",
    authorRole: "registrar",
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
  },
  {
    id: "a-2",
    title: "Tuition Payment Deadline Extended",
    body: "The deadline for 2nd-installment tuition has been extended to Oct 25. Pay online via the Finances page or at the Cashier's Office.",
    category: "finance",
    audience: "student",
    pinned: true,
    authorName: "Finance Office",
    authorRole: "finance",
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: "a-3",
    title: "Foundation Week 2026 — Save the Date",
    body: "Join us Nov 4–8 for Foundation Week! Activities include the Got Talent competition, sports tournament, and the alumni homecoming gala.",
    category: "event",
    audience: "all",
    pinned: false,
    authorName: "Student Affairs",
    authorRole: "admin",
    createdAt: Date.now() - 1000 * 60 * 60 * 48,
  },
  {
    id: "a-4",
    title: "Faculty Meeting — Friday 3PM",
    body: "All faculty members are required to attend the curriculum review meeting at the Conference Hall this Friday at 3:00 PM.",
    category: "general",
    audience: "faculty",
    pinned: false,
    authorName: "Dr. Maria Santos",
    authorRole: "faculty",
    createdAt: Date.now() - 1000 * 60 * 60 * 72,
  },
];

function read(): Announcement[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      window.localStorage.setItem(KEY, JSON.stringify(SEED));
      return SEED;
    }
    return JSON.parse(raw) as Announcement[];
  } catch {
    return SEED;
  }
}

function write(items: Announcement[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function useAnnouncements() {
  const [items, setItems] = useState<Announcement[]>(() => read());

  useEffect(() => {
    const sync = () => setItems(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const add = useCallback(
    (a: Omit<Announcement, "id" | "createdAt">) => {
      const next: Announcement = {
        ...a,
        id: `a-${Date.now()}`,
        createdAt: Date.now(),
      };
      const updated = [next, ...read()];
      write(updated);
      setItems(updated);
    },
    []
  );

  const remove = useCallback((id: string) => {
    const updated = read().filter((a) => a.id !== id);
    write(updated);
    setItems(updated);
  }, []);

  const togglePin = useCallback((id: string) => {
    const updated = read().map((a) =>
      a.id === id ? { ...a, pinned: !a.pinned } : a
    );
    write(updated);
    setItems(updated);
  }, []);

  return { items, add, remove, togglePin };
}

export function canPostAnnouncements(role: string): boolean {
  return role === "admin" || role === "registrar" || role === "faculty" || role === "finance";
}

export function visibleTo(a: Announcement, role: string): boolean {
  return a.audience === "all" || a.audience === role;
}
