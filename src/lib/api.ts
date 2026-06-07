const API_BASE = import.meta.env.VITE_API_BASE ?? "";

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers ?? {}),
    },
    ...opts,
  });

  if (!response.ok) {
    let payload: { error?: string } | null = null;
    try {
      payload = await response.json();
    } catch {
      // ignore parse errors
    }
    throw new Error(payload?.error ?? response.statusText);
  }

  if (response.status === 204) {
    return undefined as unknown as T;
  }

  return response.json();
}

export interface SubjectPayload {
  code: string;
  title: string;
  units: number;
  schedule: string;
  room: string;
  instructor: string;
}

export interface StudentRegistrationPayload {
  firstName: string;
  middleName?: string | null;
  suffix?: string | null;
  lastName: string;
  email: string;
  password: string;
  gender?: string | null;
  dob?: string | null;
  age?: number | null;
  civilStatus?: string | null;
  nationality?: string | null;
  religion?: string | null;
  educationLevel: "JHS" | "SHS" | "College";
  program: string;
  yearLevel: string;
  gradeLevel: string;
  strand: string;
  studentType?: string | null;
  academicYear?: string | null;
  semester?: string | null;
  section?: string | null;
  previousSchool?: string | null;
  lastGrade?: string | null;
  contactNumber: string;
  address: string;
  city?: string | null;
  province?: string | null;
  zip?: string | null;
  fatherName?: string | null;
  fatherOccupation?: string | null;
  fatherContact?: string | null;
  motherName?: string | null;
  motherOccupation?: string | null;
  motherContact?: string | null;
  guardianName?: string | null;
  guardianOccupation?: string | null;
  guardianContact?: string | null;
  guardianRelation?: string | null;
  parentName?: string | null;
  parentContact?: string | null;
  parentAddress?: string | null;
  emergencyName?: string | null;
  emergencyContact?: string | null;
  emergencyAddress?: string | null;
  emergencyRelation?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface GradePayload {
  studentId: string;
  subjectId: string;
  grade: number;
  remarks?: string;
}

export interface AttendancePayload {
  studentId: string;
  subjectId: string;
  date: string;
  status: "present" | "absent" | "late";
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subjectId: string;
  date: string;
  status: "present" | "absent" | "late";
  updatedAt: number;
}

export async function fetchAttendance(subjectId: string, date: string) {
  const query = new URLSearchParams({ subjectId, date });
  return request<AttendanceRecord[]>(`/api/attendance?${query.toString()}`);
}

export async function saveAttendance(attendance: AttendancePayload) {
  return request<AttendanceRecord>("/api/attendance", {
    method: "POST",
    body: JSON.stringify(attendance),
  });
}

export async function fetchSubjects() {
  return request<Subject[]>("/api/subjects");
}

export async function createSubject(subject: SubjectPayload) {
  return request<Subject>("/api/subjects", {
    method: "POST",
    body: JSON.stringify(subject),
  });
}

export async function updateSubjectApi(id: string, subject: Partial<SubjectPayload>) {
  return request<Subject>(`/api/subjects/${id}`, {
    method: "PUT",
    body: JSON.stringify(subject),
  });
}

export async function deleteSubjectApi(id: string) {
  return request<void>(`/api/subjects/${id}`, {
    method: "DELETE",
  });
}

export async function fetchStudents(status?: string) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return request<StudentRegistration[]>(`/api/students${query}`);
}

export async function createStudent(student: StudentRegistrationPayload) {
  return request<StudentRegistration>("/api/students", {
    method: "POST",
    body: JSON.stringify(student),
  });
}

export async function updateStudent(studentId: string, patch: Partial<StudentRegistrationPayload & { status?: string; reviewedAt?: string; reviewNote?: string }>) {
  return request<StudentRegistration>(`/api/students/${encodeURIComponent(studentId)}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

export async function loginStudent(email: string, password: string) {
  return request<StudentRegistration>("/api/students/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchGrades(subjectId?: string, studentId?: string) {
  const params = new URLSearchParams();
  if (subjectId) params.set("subjectId", subjectId);
  if (studentId) params.set("studentId", studentId);
  const query = params.toString() ? `?${params.toString()}` : "";
  return request<GradeEntry[]>(`/api/grades${query}`);
}

export async function saveGrade(grade: GradePayload) {
  return request<GradeEntry>("/api/grades", {
    method: "POST",
    body: JSON.stringify(grade),
  });
}

export async function deleteGradeApi(studentId: string, subjectId: string) {
  return request<void>(`/api/grades?studentId=${encodeURIComponent(studentId)}&subjectId=${encodeURIComponent(subjectId)}`, {
    method: "DELETE",
  });
}

export interface Account {
  id: string;
  name: string;
  program: string;
  assessed: number;
  paid: number;
  balance: number;
}

export interface ClearanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  program: string;
  amountCleared: number;
  referenceNumber: string;
  issuedAt: string;
  issuedBy: string;
  semester: string;
  status: "issued" | "revoked";
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  amount: number;
  checkoutUrl: string;
  referenceNumber: string;
  status: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export async function fetchAccounts() {
  return request<Account[]>("/api/accounts");
}

export async function markAccountPaid(studentId: string) {
  return request<Account>(`/api/accounts/${encodeURIComponent(studentId)}/pay`, {
    method: "PUT",
  });
}

export async function fetchClearances(studentId?: string, semester?: string) {
  const params = new URLSearchParams();
  if (studentId) params.set("studentId", studentId);
  if (semester) params.set("semester", semester);
  const query = params.toString() ? `?${params.toString()}` : "";
  return request<ClearanceRecord[]>(`/api/clearances${query}`);
}

export async function issueClearance(studentId: string, issuedBy: string, semester: string) {
  return request<ClearanceRecord>("/api/clearances", {
    method: "POST",
    body: JSON.stringify({ studentId, issuedBy, semester }),
  });
}

export async function revokeClearance(id: string) {
  return request<ClearanceRecord>(`/api/clearances/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "revoked" }),
  });
}

export async function fetchPayments(studentId: string) {
  return request<PaymentRecord[]>(`/api/payments?studentId=${encodeURIComponent(studentId)}`);
}

export async function createPaymentRecord(payment: {
  studentId: string;
  amount: number;
  checkoutUrl: string;
  referenceNumber: string;
  status: string;
  description: string;
  createdAt: string;
}) {
  return request<PaymentRecord>("/api/payments", {
    method: "POST",
    body: JSON.stringify(payment),
  });
}

export async function updatePaymentStatus(paymentId: string, status: string) {
  return request<PaymentRecord>(`/api/payments/${encodeURIComponent(paymentId)}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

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

export interface StudentRegistration {
  id: string;
  studentId: string;
  firstName: string;
  middleName?: string | null;
  suffix?: string | null;
  lastName: string;
  email: string;
  password: string;
  gender?: string | null;
  dob?: string | null;
  age?: number | null;
  civilStatus?: string | null;
  nationality?: string | null;
  religion?: string | null;
  educationLevel: "JHS" | "SHS" | "College";
  program: string;
  yearLevel: string;
  gradeLevel: string;
  strand: string;
  studentType?: string | null;
  academicYear?: string | null;
  semester?: string | null;
  section?: string | null;
  previousSchool?: string | null;
  lastGrade?: string | null;
  contactNumber: string;
  address: string;
  city?: string | null;
  province?: string | null;
  zip?: string | null;
  fatherName?: string | null;
  fatherOccupation?: string | null;
  fatherContact?: string | null;
  motherName?: string | null;
  motherOccupation?: string | null;
  motherContact?: string | null;
  guardianName?: string | null;
  guardianOccupation?: string | null;
  guardianContact?: string | null;
  guardianRelation?: string | null;
  parentName?: string | null;
  parentContact?: string | null;
  parentAddress?: string | null;
  emergencyName?: string | null;
  emergencyContact?: string | null;
  emergencyAddress?: string | null;
  emergencyRelation?: string | null;
  status: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface GradeEntry {
  id: string;
  studentId: string;
  subjectId: string;
  grade: number;
  remarks?: string;
  submittedAt: number;
}
