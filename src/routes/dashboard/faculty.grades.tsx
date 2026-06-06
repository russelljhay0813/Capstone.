import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";
import { BookOpen, Plus, Trash2, Save, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useSubjects } from "@/lib/subjects-store";
import {
  useGrades,
  addOrUpdateGrade,
  removeGrade,
  getGradeByStudentAndSubject,
} from "@/lib/grades-store";
import { getApprovedStudents, REGISTRATIONS_EVENT, type StudentRegistration } from "@/lib/registrations-store";

export const Route = createFileRoute("/dashboard/faculty/grades")({
  component: FacultyGrades,
});

function FacultyGrades() {
  const subjects = useSubjects();
  const grades = useGrades();
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [currentGrades, setCurrentGrades] = useState<Record<string, number>>({});
  const [currentRemarks, setCurrentRemarks] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{
    studentId: string;
    subjectId: string;
  } | null>(null);

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId),
    [selectedSubjectId, subjects],
  );

  const selectedGrades = useMemo(
    () => grades.filter((g) => g.subjectId === selectedSubjectId),
    [grades, selectedSubjectId],
  );

  useEffect(() => {
    let mounted = true;
    const loadStudents = async () => {
      try {
        const approved = await getApprovedStudents();
        if (mounted) setStudents(approved);
      } catch {
        if (mounted) setStudents([]);
      }
    };
    loadStudents();
    const onRegistrationsChange = () => {
      loadStudents();
    };
    window.addEventListener(REGISTRATIONS_EVENT, onRegistrationsChange);
    return () => {
      mounted = false;
      window.removeEventListener(REGISTRATIONS_EVENT, onRegistrationsChange);
    };
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) {
      setCurrentGrades({});
      setCurrentRemarks({});
      return;
    }

    const gradesMap: Record<string, number> = {};
    const remarksMap: Record<string, string> = {};

    selectedGrades.forEach((g) => {
      gradesMap[g.studentId] = g.grade;
      if (g.remarks) remarksMap[g.studentId] = g.remarks;
    });

    setCurrentGrades(gradesMap);
    setCurrentRemarks(remarksMap);
  }, [selectedGrades, selectedSubjectId]);

  const handleSubjectChange = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
  };

  const handleGradeChange = (studentId: string, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 1.0 && numValue <= 5.0) {
      setCurrentGrades((prev) => ({ ...prev, [studentId]: numValue }));
    } else if (value === "") {
      setCurrentGrades((prev) => {
        const next = { ...prev };
        delete next[studentId];
        return next;
      });
    }
  };

  const handleRemarksChange = (studentId: string, value: string) => {
    setCurrentRemarks((prev) => ({ ...prev, [studentId]: value }));
  };

  const handleSaveGrade = async (studentId: string) => {
    if (!selectedSubjectId) {
      toast.error("Please select a subject first");
      return;
    }

    const grade = currentGrades[studentId];
    if (grade === undefined) {
      toast.error("Please enter a grade");
      return;
    }

    const remarks = currentRemarks[studentId] || "";
    await addOrUpdateGrade(studentId, selectedSubjectId, grade, remarks);
    toast.success("Grade saved successfully");
  };

  const handleDeleteGrade = async (studentId: string, subjectId: string) => {
    await removeGrade(studentId, subjectId);
    setCurrentGrades((prev) => {
      const next = { ...prev };
      delete next[studentId];
      return next;
    });
    setCurrentRemarks((prev) => {
      const next = { ...prev };
      delete next[studentId];
      return next;
    });
    setDeleteTarget(null);
    toast.success("Grade deleted successfully");
  };

  const getGradeStatus = (grade: number) => {
    if (grade <= 1.25) return { label: "Excellent", color: "bg-green-100 text-green-700" };
    if (grade <= 1.75) return { label: "Very Good", color: "bg-blue-100 text-blue-700" };
    if (grade <= 2.25) return { label: "Good", color: "bg-cyan-100 text-cyan-700" };
    if (grade <= 3.0) return { label: "Passed", color: "bg-yellow-100 text-yellow-700" };
    return { label: "Failed", color: "bg-red-100 text-red-700" };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-foreground">Grade Entry</h1>
        <p className="text-sm text-muted-foreground">
          Enter and manage grades for students per subject
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground">Active Subjects</p>
          <p className="mt-1 font-heading text-2xl font-bold text-foreground">{subjects.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground">Total Students</p>
          <p className="mt-1 font-heading text-2xl font-bold text-foreground">{students.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground">Grades Submitted</p>
          <p className="mt-1 font-heading text-2xl font-bold text-foreground">{grades.length}</p>
        </div>
      </div>

      {/* Subject Selection */}
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-heading text-sm font-semibold text-card-foreground mb-4">
          Select Subject
        </h2>

        {subjects.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg bg-muted/50 px-4 py-8">
            <AlertCircle className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No subjects assigned yet. Add subjects in the Classes section first.
            </p>
          </div>
        ) : (
          <Select value={selectedSubjectId} onValueChange={handleSubjectChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a subject to enter grades" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((subject) => (
                <SelectItem key={subject.id} value={subject.id}>
                  {subject.code} - {subject.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Grade Entry Form */}
      {selectedSubject && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border bg-card p-5 shadow-sm"
        >
          <div className="mb-4">
            <h2 className="font-heading text-sm font-semibold text-card-foreground">
              {selectedSubject.code} - {selectedSubject.title}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Schedule: {selectedSubject.schedule} | Room: {selectedSubject.room} | Units:{" "}
              {selectedSubject.units}
            </p>
          </div>

          {students.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg bg-muted/50 px-4 py-8">
              <AlertCircle className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No approved students available. Students must register and be approved by the
                registrar.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b">
                    <TableHead className="py-3 px-4 text-left text-xs font-semibold">
                      Student ID
                    </TableHead>
                    <TableHead className="py-3 px-4 text-left text-xs font-semibold">
                      Name
                    </TableHead>
                    <TableHead className="py-3 px-4 text-left text-xs font-semibold">
                      Grade (1.0-5.0)
                    </TableHead>
                    <TableHead className="py-3 px-4 text-left text-xs font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="py-3 px-4 text-left text-xs font-semibold">
                      Remarks (Optional)
                    </TableHead>
                    <TableHead className="py-3 px-4 text-center text-xs font-semibold">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => {
                    const studentGrade = currentGrades[student.studentId];
                    const status = studentGrade ? getGradeStatus(studentGrade) : null;
                    const existingGrade = getGradeByStudentAndSubject(
                      grades,
                      student.studentId,
                      selectedSubjectId,
                    );

                    return (
                      <motion.tr
                        key={student.studentId}
                        className="border-b border-border/50 hover:bg-muted/50"
                        layout
                      >
                        <TableCell className="py-3 px-4 text-sm font-mono text-foreground">
                          {student.studentId}
                        </TableCell>
                        <TableCell className="py-3 px-4 text-sm text-foreground">
                          {student.firstName} {student.lastName}
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <Input
                            type="number"
                            min="1.0"
                            max="5.0"
                            step="0.25"
                            placeholder="—"
                            value={studentGrade ?? ""}
                            onChange={(e) => handleGradeChange(student.studentId, e.target.value)}
                            className="w-24"
                          />
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          {status && (
                            <span className={`inline-block px-2.5 py-1 rounded text-xs font-semibold ${status.color}`}>
                              {status.label}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <Input
                            type="text"
                            placeholder="Add remarks..."
                            value={currentRemarks[student.studentId] ?? ""}
                            onChange={(e) => handleRemarksChange(student.studentId, e.target.value)}
                            className="w-32"
                          />
                        </TableCell>
                        <TableCell className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {studentGrade !== undefined && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleSaveGrade(student.studentId)}
                                className="gap-1"
                              >
                                <Save className="h-3 w-3" />
                                Save
                              </Button>
                            )}
                            {existingGrade && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setDeleteTarget({
                                    studentId: student.studentId,
                                    subjectId: selectedSubjectId,
                                  })
                                }
                                className="gap-1 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </motion.div>
      )}

      {/* Grade Scale Reference */}
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-heading text-sm font-semibold text-card-foreground mb-3">
          Grade Scale Reference
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { range: "1.00 - 1.25", label: "Excellent", color: "bg-green-100 text-green-700" },
            { range: "1.26 - 1.75", label: "Very Good", color: "bg-blue-100 text-blue-700" },
            { range: "1.76 - 2.25", label: "Good", color: "bg-cyan-100 text-cyan-700" },
            { range: "2.26 - 3.00", label: "Passed", color: "bg-yellow-100 text-yellow-700" },
            { range: "3.01 - 5.00", label: "Failed", color: "bg-red-100 text-red-700" },
          ].map((item) => (
            <div key={item.range} className="flex items-center gap-3">
              <span className={`inline-block px-3 py-1 rounded text-xs font-semibold ${item.color}`}>
                {item.range}
              </span>
              <span className="text-sm text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Grade</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this grade? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  handleDeleteGrade(deleteTarget.studentId, deleteTarget.subjectId);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
