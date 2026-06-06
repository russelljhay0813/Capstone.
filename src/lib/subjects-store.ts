import { useEffect, useState, useCallback } from "react";
import { fetchSubjects, createSubject, updateSubjectApi, deleteSubjectApi } from "./api";

export interface Subject {
  id: string;
  code: string;
  title: string;
  units: number;
  schedule: string;
  room: string;
  instructor: string;
  addedAt: number;
}

const EVENT = "bwest:subjects-changed";

function broadcastUpdate() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT));
}

export async function addSubject(subject: Omit<Subject, "id" | "addedAt">): Promise<Subject> {
  const created = await createSubject(subject);
  broadcastUpdate();
  return created;
}

export async function removeSubject(id: string) {
  await deleteSubjectApi(id);
  broadcastUpdate();
}

export async function updateSubject(
  id: string,
  patch: Partial<Omit<Subject, "id" | "addedAt">>,
) {
  await updateSubjectApi(id, patch);
  broadcastUpdate();
}

export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchSubjects();
      setSubjects(data);
    } catch {
      setSubjects([]);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onChange = () => {
      refresh();
    };
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  return subjects;
}
