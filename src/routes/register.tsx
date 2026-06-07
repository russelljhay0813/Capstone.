import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, CheckCircle2, ArrowLeft, User, Phone, BookOpen, Users, AlertCircle } from "lucide-react";
import { z } from "zod";
import { emailExists, submitRegistration } from "@/lib/registrations-store";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Student Registration — BWEST College" },
      { name: "description", content: "Apply for admission to BWEST College. Submit your registration for registrar approval." },
    ],
  }),
  component: RegisterPage,
});

const PROGRAMS = [
  "BS Computer Science",
  "BS Information Technology",
  "BS Business Administration",
  "BS Accountancy",
  "BS Education",
  "BS Nursing",
];

const STRANDS = ["STEM", "ABM", "HUMSS", "TVL"];
const JHS_GRADES = ["Grade 7", "Grade 8", "Grade 9", "Grade 10"];
const SHS_GRADES = ["Grade 11", "Grade 12"];
const COLLEGE_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const SEMESTERS = ["1st Semester", "2nd Semester", "Summer"];
const STUDENT_TYPES = ["New", "Continuing", "Transferee", "Returnee"];
const CIVIL_STATUS = ["Single", "Married", "Widowed", "Separated"];
const GENDERS = ["Male", "Female", "Prefer not to say"];

const baseSchema = {
  firstName: z.string().trim().min(1, "Required").max(60),
  lastName: z.string().trim().min(1, "Required").max(60),
  email: z.string().trim().email("Invalid email").max(120),
  password: z.string().min(6, "Min 6 characters").max(72),
  contactNumber: z.string().trim().min(7, "Invalid").max(20),
  address: z.string().trim().min(1, "Required").max(200),
};

const schema = z.discriminatedUnion("educationLevel", [
  z.object({
    ...baseSchema,
    educationLevel: z.literal("College"),
    program: z.string().min(1, "Select a program"),
    yearLevel: z.string().min(1, "Select year level"),
    gradeLevel: z.string().default(""),
    strand: z.string().default(""),
  }),
  z.object({
    ...baseSchema,
    educationLevel: z.literal("JHS"),
    program: z.string().default(""),
    yearLevel: z.string().default(""),
    gradeLevel: z.string().min(1, "Select grade level"),
    strand: z.string().default(""),
  }),
  z.object({
    ...baseSchema,
    educationLevel: z.literal("SHS"),
    program: z.string().default(""),
    yearLevel: z.string().default(""),
    gradeLevel: z.string().min(1, "Select grade level"),
    strand: z.string().min(1, "Select strand"),
  }),
]);

type FormState = {
  // core
  firstName: string; lastName: string; email: string; password: string;
  educationLevel: "JHS" | "SHS" | "College";
  program: string; yearLevel: string; gradeLevel: string; strand: string;
  contactNumber: string; address: string;
  // personal
  middleName: string; suffix: string; gender: string; dob: string;
  civilStatus: string; nationality: string; religion: string;
  // contact extras
  mobileNumber: string; cityMunicipality: string; province: string; zipCode: string;
  // academic
  studentType: string; academicYear: string; semester: string; section: string;
  previousSchool: string; lastGradeCompleted: string;
  // parents/guardian
  fatherName: string; fatherOccupation: string; fatherContact: string;
  motherName: string; motherOccupation: string; motherContact: string;
  guardianName: string; guardianContact: string; guardianRelation: string;
  // emergency
  emergencyName: string; emergencyRelation: string; emergencyContact: string; emergencyAddress: string;
};

function RegisterPage() {
  const currentYear = new Date().getFullYear();
  const [form, setForm] = useState<FormState>({
    firstName: "", lastName: "", email: "", password: "",
    educationLevel: "College",
    program: "", yearLevel: "1st Year", gradeLevel: "", strand: "",
    contactNumber: "", address: "",
    middleName: "", suffix: "", gender: "", dob: "",
    civilStatus: "Single", nationality: "Filipino", religion: "",
    mobileNumber: "", cityMunicipality: "", province: "", zipCode: "",
    studentType: "New", academicYear: `${currentYear}-${currentYear + 1}`, semester: "1st Semester", section: "",
    previousSchool: "", lastGradeCompleted: "",
    fatherName: "", fatherOccupation: "", fatherContact: "",
    motherName: "", motherOccupation: "", motherContact: "",
    guardianName: "", guardianContact: "", guardianRelation: "",
    emergencyName: "", emergencyRelation: "", emergencyContact: "", emergencyAddress: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const age = useMemo(() => {
    if (!form.dob) return "";
    const d = new Date(form.dob);
    if (isNaN(d.getTime())) return "";
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
    return a >= 0 && a < 130 ? String(a) : "";
  }, [form.dob]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => {
    const next: FormState = { ...f, [k]: v };
    if (k === "educationLevel") {
      next.program = "";
      next.yearLevel = v === "College" ? "1st Year" : "";
      next.gradeLevel = v === "JHS" ? "Grade 7" : v === "SHS" ? "Grade 11" : "";
      next.strand = "";
    }
    return next;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const core = {
      firstName: form.firstName, lastName: form.lastName, email: form.email, password: form.password,
      educationLevel: form.educationLevel, program: form.program, yearLevel: form.yearLevel,
      gradeLevel: form.gradeLevel, strand: form.strand,
      contactNumber: form.contactNumber || form.mobileNumber, address: form.address,
    };
    const parsed = schema.safeParse(core);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { fieldErrors[i.path[0] as string] = i.message; });
      setErrors(fieldErrors);
      return;
    }
    if (await emailExists(form.email)) {
      setErrors({ email: "This email is already registered" });
      return;
    }
    await submitRegistration({
      ...parsed.data,
      middleName: form.middleName || undefined,
      suffix: form.suffix || undefined,
      gender: form.gender || undefined,
      dob: form.dob || undefined,
      age: age ? Number(age) : undefined,
      civilStatus: form.civilStatus || undefined,
      nationality: form.nationality || undefined,
      religion: form.religion || undefined,
      city: form.cityMunicipality || undefined,
      province: form.province || undefined,
      zip: form.zipCode || undefined,
      studentType: form.studentType || undefined,
      academicYear: form.academicYear || undefined,
      semester: form.semester || undefined,
      section: form.section || undefined,
      previousSchool: form.previousSchool || undefined,
      lastGrade: form.lastGradeCompleted || undefined,
      fatherName: form.fatherName || undefined,
      fatherOccupation: form.fatherOccupation || undefined,
      fatherContact: form.fatherContact || undefined,
      motherName: form.motherName || undefined,
      motherOccupation: form.motherOccupation || undefined,
      motherContact: form.motherContact || undefined,
      guardianName: form.guardianName || undefined,
      guardianOccupation: form.guardianOccupation || undefined,
      guardianContact: form.guardianContact || undefined,
      guardianRelation: form.guardianRelation || undefined,
      emergencyName: form.emergencyName || undefined,
      emergencyContact: form.emergencyContact || undefined,
      emergencyAddress: form.emergencyAddress || undefined,
      emergencyRelation: form.emergencyRelation || undefined,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="font-heading text-xl font-bold text-foreground">Application Submitted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Thank you, <span className="font-medium text-foreground">{form.firstName}</span>. Your registration is now pending review by the Registrar's Office.
            You'll be able to log in once your application is approved.
          </p>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>
        </motion.div>
      </div>
    );
  }

  const isCollege = form.educationLevel === "College";
  const isJHS = form.educationLevel === "JHS";
  const isSHS = form.educationLevel === "SHS";

  return (
    <div className="flex min-h-screen items-start justify-center bg-background px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-4xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Student Registration</h1>
          <p className="mt-1 text-sm text-muted-foreground">Apply for admission. Approval by the Registrar is required before login.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <Section icon={<User className="h-4 w-4" />} title="Personal Information">
            <Field label="Education Level" error={errors.educationLevel}>
              <select className="input" value={form.educationLevel} onChange={(e) => set("educationLevel", e.target.value as FormState["educationLevel"])}>
                <option value="JHS">Junior High School (Grade 7–10)</option>
                <option value="SHS">Senior High School (Grade 11–12)</option>
                <option value="College">College</option>
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="First Name" error={errors.firstName}>
                <input className="input" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
              </Field>
              <Field label="Middle Name">
                <input className="input" value={form.middleName} onChange={(e) => set("middleName", e.target.value)} />
              </Field>
              <Field label="Last Name" error={errors.lastName}>
                <input className="input" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
              </Field>
              <Field label="Suffix (Jr., Sr., III, etc.)">
                <input className="input" value={form.suffix} onChange={(e) => set("suffix", e.target.value)} />
              </Field>
              <Field label="Gender">
                <select className="input" value={form.gender} onChange={(e) => set("gender", e.target.value)}>
                  <option value="">Select...</option>
                  {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </Field>
              <Field label="Date of Birth">
                <input type="date" className="input" value={form.dob} onChange={(e) => set("dob", e.target.value)} />
              </Field>
              <Field label="Age">
                <input className="input bg-muted/30" value={age} readOnly placeholder="Auto" />
              </Field>
              <Field label="Civil Status">
                <select className="input" value={form.civilStatus} onChange={(e) => set("civilStatus", e.target.value)}>
                  {CIVIL_STATUS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Nationality">
                <input className="input" value={form.nationality} onChange={(e) => set("nationality", e.target.value)} />
              </Field>
              <Field label="Religion">
                <input className="input" value={form.religion} onChange={(e) => set("religion", e.target.value)} />
              </Field>
              <Field label="Email" error={errors.email}>
                <input type="email" className="input" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <Field label="Password" error={errors.password}>
                <input type="password" className="input" value={form.password} onChange={(e) => set("password", e.target.value)} />
              </Field>
            </div>
          </Section>

          {/* Contact Information */}
          <Section icon={<Phone className="h-4 w-4" />} title="Contact Information">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Mobile Number" error={errors.contactNumber}>
                <input className="input" value={form.mobileNumber} onChange={(e) => { set("mobileNumber", e.target.value); set("contactNumber", e.target.value); }} />
              </Field>
              <Field label="Email Address">
                <input className="input bg-muted/30" value={form.email} readOnly />
              </Field>
              <Field label="Home Address" error={errors.address}>
                <input className="input" value={form.address} onChange={(e) => set("address", e.target.value)} />
              </Field>
              <Field label="City / Municipality">
                <input className="input" value={form.cityMunicipality} onChange={(e) => set("cityMunicipality", e.target.value)} />
              </Field>
              <Field label="Province">
                <input className="input" value={form.province} onChange={(e) => set("province", e.target.value)} />
              </Field>
              <Field label="ZIP Code">
                <input className="input" value={form.zipCode} onChange={(e) => set("zipCode", e.target.value)} />
              </Field>
            </div>
          </Section>

          {/* Academic Information */}
          <Section icon={<BookOpen className="h-4 w-4" />} title="Academic Information">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Student Type">
                <select className="input" value={form.studentType} onChange={(e) => set("studentType", e.target.value)}>
                  {STUDENT_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Academic Year">
                <input className="input" value={form.academicYear} onChange={(e) => set("academicYear", e.target.value)} placeholder="2026-2027" />
              </Field>
              <Field label="Semester">
                <select className="input" value={form.semester} onChange={(e) => set("semester", e.target.value)}>
                  {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>

              {isCollege && (
                <>
                  <Field label="Program / Course" error={errors.program}>
                    <select className="input" value={form.program} onChange={(e) => set("program", e.target.value)}>
                      <option value="">Select program...</option>
                      {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field label="Year Level" error={errors.yearLevel}>
                    <select className="input" value={form.yearLevel} onChange={(e) => set("yearLevel", e.target.value)}>
                      {COLLEGE_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </Field>
                </>
              )}
              {isJHS && (
                <Field label="Grade Level" error={errors.gradeLevel}>
                  <select className="input" value={form.gradeLevel} onChange={(e) => set("gradeLevel", e.target.value)}>
                    <option value="">Select grade...</option>
                    {JHS_GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </Field>
              )}
              {isSHS && (
                <>
                  <Field label="Grade Level" error={errors.gradeLevel}>
                    <select className="input" value={form.gradeLevel} onChange={(e) => set("gradeLevel", e.target.value)}>
                      <option value="">Select grade...</option>
                      {SHS_GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Field>
                  <Field label="Strand" error={errors.strand}>
                    <select className="input" value={form.strand} onChange={(e) => set("strand", e.target.value)}>
                      <option value="">Select strand...</option>
                      {STRANDS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                </>
              )}

              <Field label="Section (if applicable)">
                <input className="input" value={form.section} onChange={(e) => set("section", e.target.value)} />
              </Field>
              <Field label="Previous School Attended">
                <input className="input" value={form.previousSchool} onChange={(e) => set("previousSchool", e.target.value)} />
              </Field>
              <Field label="Last Grade / Level Completed">
                <input className="input" value={form.lastGradeCompleted} onChange={(e) => set("lastGradeCompleted", e.target.value)} />
              </Field>
            </div>
          </Section>

          {/* Parent / Guardian */}
          <Section icon={<Users className="h-4 w-4" />} title="Parent / Guardian Information">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Father's Name">
                <input className="input" value={form.fatherName} onChange={(e) => set("fatherName", e.target.value)} />
              </Field>
              <Field label="Father's Occupation">
                <input className="input" value={form.fatherOccupation} onChange={(e) => set("fatherOccupation", e.target.value)} />
              </Field>
              <Field label="Father's Contact Number">
                <input className="input" value={form.fatherContact} onChange={(e) => set("fatherContact", e.target.value)} />
              </Field>
              <Field label="Mother's Name">
                <input className="input" value={form.motherName} onChange={(e) => set("motherName", e.target.value)} />
              </Field>
              <Field label="Mother's Occupation">
                <input className="input" value={form.motherOccupation} onChange={(e) => set("motherOccupation", e.target.value)} />
              </Field>
              <Field label="Mother's Contact Number">
                <input className="input" value={form.motherContact} onChange={(e) => set("motherContact", e.target.value)} />
              </Field>
              <Field label="Guardian's Name (if different)">
                <input className="input" value={form.guardianName} onChange={(e) => set("guardianName", e.target.value)} />
              </Field>
              <Field label="Guardian's Contact Number">
                <input className="input" value={form.guardianContact} onChange={(e) => set("guardianContact", e.target.value)} />
              </Field>
              <Field label="Relationship to Student">
                <input className="input" value={form.guardianRelation} onChange={(e) => set("guardianRelation", e.target.value)} />
              </Field>
            </div>
          </Section>

          {/* Emergency Contact */}
          <Section icon={<AlertCircle className="h-4 w-4" />} title="Emergency Contact">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
              <Field label="Emergency Contact Person">
                <input className="input" value={form.emergencyName} onChange={(e) => set("emergencyName", e.target.value)} />
              </Field>
              <Field label="Relationship to Student">
                <input className="input" value={form.emergencyRelation} onChange={(e) => set("emergencyRelation", e.target.value)} />
              </Field>
              <Field label="Contact Number">
                <input className="input" value={form.emergencyContact} onChange={(e) => set("emergencyContact", e.target.value)} />
              </Field>
              <Field label="Address">
                <input className="input" value={form.emergencyAddress} onChange={(e) => set("emergencyAddress", e.target.value)} />
              </Field>
            </div>
          </Section>

          <div className="flex items-center justify-between pt-2">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">← Back to Login</Link>
            <button type="submit" className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
              Submit Application
            </button>
          </div>
        </form>
      </motion.div>
      <style>{`.input{width:100%;border:1px solid hsl(var(--border));background:transparent;border-radius:0.5rem;padding:0.5rem 0.75rem;font-size:0.875rem;color:hsl(var(--foreground));outline:none}.input:focus{border-color:hsl(var(--accent));box-shadow:0 0 0 2px hsl(var(--accent)/0.2)}`}</style>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2 border-b pb-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">{icon}</span>
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
