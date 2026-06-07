import express from "express";
import cors from "cors";
import crypto from "crypto";
import { openDb, initDb, run, all, get } from "./db.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const db = await openDb();
await initDb(db);

app.get("/api/subjects", async (req, res) => {
  const rows = await all(db, "SELECT * FROM subjects ORDER BY addedAt DESC");
  res.json(rows);
});

app.get("/api/subjects/:id", async (req, res) => {
  const row = await get(db, "SELECT * FROM subjects WHERE id = ?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Subject not found" });
  res.json(row);
});

app.post("/api/subjects", async (req, res) => {
  const { code, title, units, schedule, room, instructor } = req.body;
  if (!code || !title) return res.status(400).json({ error: "Subject code and title are required" });
  const subject = {
    id: crypto.randomUUID(),
    code: String(code).toUpperCase(),
    title: String(title).trim(),
    units: Number(units) || 3,
    schedule: String(schedule || "TBA").trim(),
    room: String(room || "TBA").trim(),
    instructor: String(instructor || "Faculty").trim(),
    addedAt: Date.now(),
  };
  await run(
    db,
    `INSERT INTO subjects (id, code, title, units, schedule, room, instructor, addedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [subject.id, subject.code, subject.title, subject.units, subject.schedule, subject.room, subject.instructor, subject.addedAt],
  );
  res.status(201).json(subject);
});

app.put("/api/subjects/:id", async (req, res) => {
  const { code, title, units, schedule, room, instructor } = req.body;
  const existing = await get(db, "SELECT * FROM subjects WHERE id = ?", [req.params.id]);
  if (!existing) return res.status(404).json({ error: "Subject not found" });
  const updated = {
    ...existing,
    code: code ? String(code).toUpperCase() : existing.code,
    title: title ? String(title).trim() : existing.title,
    units: units !== undefined ? Number(units) || existing.units : existing.units,
    schedule: schedule ? String(schedule).trim() : existing.schedule,
    room: room ? String(room).trim() : existing.room,
    instructor: instructor ? String(instructor).trim() : existing.instructor,
  };
  await run(
    db,
    `UPDATE subjects SET code = ?, title = ?, units = ?, schedule = ?, room = ?, instructor = ? WHERE id = ?`,
    [updated.code, updated.title, updated.units, updated.schedule, updated.room, updated.instructor, req.params.id],
  );
  res.json(updated);
});

app.delete("/api/subjects/:id", async (req, res) => {
  await run(db, "DELETE FROM subjects WHERE id = ?", [req.params.id]);
  res.status(204).end();
});

app.get("/api/students", async (req, res) => {
  const status = req.query.status ? String(req.query.status) : null;
  const query = status
    ? { sql: "SELECT * FROM students WHERE status = ? ORDER BY lastName, firstName", params: [status] }
    : { sql: "SELECT * FROM students ORDER BY lastName, firstName", params: [] };
  const rows = await all(db, query.sql, query.params);
  res.json(rows);
});

app.get("/api/students/:studentId", async (req, res) => {
  const row = await get(db, "SELECT * FROM students WHERE studentId = ?", [req.params.studentId]);
  if (!row) return res.status(404).json({ error: "Student not found" });
  res.json(row);
});

app.post("/api/students", async (req, res) => {
  const {
    firstName,
    lastName,
    middleName,
    suffix,
    email,
    password,
    gender,
    dob,
    age,
    civilStatus,
    nationality,
    religion,
    educationLevel,
    program,
    yearLevel,
    gradeLevel,
    strand,
    studentType,
    academicYear,
    semester,
    section,
    previousSchool,
    lastGrade,
    contactNumber,
    city,
    province,
    zip,
    fatherName,
    fatherOccupation,
    fatherContact,
    motherName,
    motherOccupation,
    motherContact,
    guardianName,
    guardianOccupation,
    guardianContact,
    guardianRelation,
    parentName,
    parentContact,
    parentAddress,
    emergencyName,
    emergencyContact,
    emergencyAddress,
    emergencyRelation,
  } = req.body;
  if (!firstName || !lastName || !email || !password || !educationLevel) {
    return res.status(400).json({ error: "Missing required student registration fields" });
  }
  const students = await all(db, "SELECT studentId FROM students WHERE studentId LIKE ?", [`${new Date().getFullYear()}-%`]);
  const nextId = `${new Date().getFullYear()}-${String(students.length + 1).padStart(5, "0")}`;
  const student = {
    id: crypto.randomUUID(),
    studentId: nextId,
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    middleName: middleName ? String(middleName).trim() : null,
    suffix: suffix ? String(suffix).trim() : null,
    email: String(email).trim().toLowerCase(),
    password: String(password),
    gender: gender ? String(gender) : null,
    dob: dob ? String(dob) : null,
    age: age ? Number(age) : null,
    civilStatus: civilStatus ? String(civilStatus) : null,
    nationality: nationality ? String(nationality) : null,
    religion: religion ? String(religion) : null,
    educationLevel: String(educationLevel),
    program: String(program || ""),
    yearLevel: String(yearLevel || ""),
    gradeLevel: String(gradeLevel || ""),
    strand: String(strand || ""),
    studentType: studentType ? String(studentType) : null,
    academicYear: academicYear ? String(academicYear) : null,
    semester: semester ? String(semester) : null,
    section: section ? String(section) : null,
    previousSchool: previousSchool ? String(previousSchool).trim() : null,
    lastGrade: lastGrade ? String(lastGrade).trim() : null,
    contactNumber: String(contactNumber || ""),
    city: city ? String(city).trim() : null,
    province: province ? String(province).trim() : null,
    zip: zip ? String(zip).trim() : null,
    fatherName: fatherName ? String(fatherName).trim() : null,
    fatherOccupation: fatherOccupation ? String(fatherOccupation).trim() : null,
    fatherContact: fatherContact ? String(fatherContact).trim() : null,
    motherName: motherName ? String(motherName).trim() : null,
    motherOccupation: motherOccupation ? String(motherOccupation).trim() : null,
    motherContact: motherContact ? String(motherContact).trim() : null,
    guardianName: guardianName ? String(guardianName).trim() : null,
    guardianOccupation: guardianOccupation ? String(guardianOccupation).trim() : null,
    guardianContact: guardianContact ? String(guardianContact).trim() : null,
    guardianRelation: guardianRelation ? String(guardianRelation).trim() : null,
    parentName: parentName ? String(parentName).trim() : null,
    parentContact: parentContact ? String(parentContact).trim() : null,
    parentAddress: parentAddress ? String(parentAddress).trim() : null,
    emergencyName: emergencyName ? String(emergencyName).trim() : null,
    emergencyContact: emergencyContact ? String(emergencyContact).trim() : null,
    emergencyAddress: emergencyAddress ? String(emergencyAddress).trim() : null,
    emergencyRelation: emergencyRelation ? String(emergencyRelation).trim() : null,
    status: "pending",
    submittedAt: new Date().toISOString(),
    reviewedAt: null,
    reviewNote: null,
  };
  await run(
    db,
    `INSERT INTO students (id, studentId, firstName, lastName, middleName, suffix, email, password, gender, dob, age, civilStatus, nationality, religion, educationLevel, program, yearLevel, gradeLevel, strand, studentType, academicYear, semester, section, previousSchool, lastGrade, contactNumber, city, province, zip, fatherName, fatherOccupation, fatherContact, motherName, motherOccupation, motherContact, guardianName, guardianOccupation, guardianContact, guardianRelation, parentName, parentContact, parentAddress, emergencyName, emergencyContact, emergencyAddress, emergencyRelation, status, submittedAt, reviewedAt, reviewNote)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      student.id,
      student.studentId,
      student.firstName,
      student.lastName,
      student.middleName,
      student.suffix,
      student.email,
      student.password,
      student.gender,
      student.dob,
      student.age,
      student.civilStatus,
      student.nationality,
      student.religion,
      student.educationLevel,
      student.program,
      student.yearLevel,
      student.gradeLevel,
      student.strand,
      student.studentType,
      student.academicYear,
      student.semester,
      student.section,
      student.previousSchool,
      student.lastGrade,
      student.contactNumber,
      student.city,
      student.province,
      student.zip,
      student.fatherName,
      student.fatherOccupation,
      student.fatherContact,
      student.motherName,
      student.motherOccupation,
      student.motherContact,
      student.guardianName,
      student.guardianOccupation,
      student.guardianContact,
      student.guardianRelation,
      student.parentName,
      student.parentContact,
      student.parentAddress,
      student.emergencyName,
      student.emergencyContact,
      student.emergencyAddress,
      student.emergencyRelation,
      student.status,
      student.submittedAt,
      student.reviewedAt,
      student.reviewNote,
    ],
  );
  res.status(201).json(student);
});

app.put("/api/students/:studentId", async (req, res) => {
  const existing = await get(db, "SELECT * FROM students WHERE studentId = ?", [req.params.studentId]);
  if (!existing) return res.status(404).json({ error: "Student not found" });
  const updates = {
    ...existing,
    firstName: req.body.firstName ?? existing.firstName,
    lastName: req.body.lastName ?? existing.lastName,
    middleName: req.body.middleName ?? existing.middleName,
    suffix: req.body.suffix ?? existing.suffix,
    email: req.body.email ? String(req.body.email).trim().toLowerCase() : existing.email,
    password: req.body.password ?? existing.password,
    gender: req.body.gender ?? existing.gender,
    dob: req.body.dob ?? existing.dob,
    age: req.body.age ?? existing.age,
    civilStatus: req.body.civilStatus ?? existing.civilStatus,
    nationality: req.body.nationality ?? existing.nationality,
    religion: req.body.religion ?? existing.religion,
    educationLevel: req.body.educationLevel ?? existing.educationLevel,
    program: req.body.program ?? existing.program,
    yearLevel: req.body.yearLevel ?? existing.yearLevel,
    gradeLevel: req.body.gradeLevel ?? existing.gradeLevel,
    strand: req.body.strand ?? existing.strand,
    studentType: req.body.studentType ?? existing.studentType,
    academicYear: req.body.academicYear ?? existing.academicYear,
    semester: req.body.semester ?? existing.semester,
    section: req.body.section ?? existing.section,
    previousSchool: req.body.previousSchool ?? existing.previousSchool,
    lastGrade: req.body.lastGrade ?? existing.lastGrade,
    contactNumber: req.body.contactNumber ?? existing.contactNumber,
    city: req.body.city ?? existing.city,
    province: req.body.province ?? existing.province,
    zip: req.body.zip ?? existing.zip,
    fatherName: req.body.fatherName ?? existing.fatherName,
    fatherOccupation: req.body.fatherOccupation ?? existing.fatherOccupation,
    fatherContact: req.body.fatherContact ?? existing.fatherContact,
    motherName: req.body.motherName ?? existing.motherName,
    motherOccupation: req.body.motherOccupation ?? existing.motherOccupation,
    motherContact: req.body.motherContact ?? existing.motherContact,
    guardianName: req.body.guardianName ?? existing.guardianName,
    guardianOccupation: req.body.guardianOccupation ?? existing.guardianOccupation,
    guardianContact: req.body.guardianContact ?? existing.guardianContact,
    guardianRelation: req.body.guardianRelation ?? existing.guardianRelation,
    parentName: req.body.parentName ?? existing.parentName,
    parentContact: req.body.parentContact ?? existing.parentContact,
    parentAddress: req.body.parentAddress ?? existing.parentAddress,
    emergencyName: req.body.emergencyName ?? existing.emergencyName,
    emergencyContact: req.body.emergencyContact ?? existing.emergencyContact,
    emergencyAddress: req.body.emergencyAddress ?? existing.emergencyAddress,
    emergencyRelation: req.body.emergencyRelation ?? existing.emergencyRelation,
    status: req.body.status ?? existing.status,
    reviewedAt: req.body.reviewedAt ?? existing.reviewedAt,
    reviewNote: req.body.reviewNote ?? existing.reviewNote,
  };
  await run(
    db,
    `UPDATE students SET firstName = ?, lastName = ?, middleName = ?, suffix = ?, email = ?, password = ?, gender = ?, dob = ?, age = ?, civilStatus = ?, nationality = ?, religion = ?, educationLevel = ?, program = ?, yearLevel = ?, gradeLevel = ?, strand = ?, studentType = ?, academicYear = ?, semester = ?, section = ?, previousSchool = ?, lastGrade = ?, contactNumber = ?, city = ?, province = ?, zip = ?, fatherName = ?, fatherOccupation = ?, fatherContact = ?, motherName = ?, motherOccupation = ?, motherContact = ?, guardianName = ?, guardianOccupation = ?, guardianContact = ?, guardianRelation = ?, parentName = ?, parentContact = ?, parentAddress = ?, emergencyName = ?, emergencyContact = ?, emergencyAddress = ?, emergencyRelation = ?, status = ?, reviewedAt = ?, reviewNote = ? WHERE studentId = ?`,
    [
      updates.firstName,
      updates.lastName,
      updates.middleName,
      updates.suffix,
      updates.email,
      updates.password,
      updates.gender,
      updates.dob,
      updates.age,
      updates.civilStatus,
      updates.nationality,
      updates.religion,
      updates.educationLevel,
      updates.program,
      updates.yearLevel,
      updates.gradeLevel,
      updates.strand,
      updates.studentType,
      updates.academicYear,
      updates.semester,
      updates.section,
      updates.previousSchool,
      updates.lastGrade,
      updates.contactNumber,
      updates.city,
      updates.province,
      updates.zip,
      updates.fatherName,
      updates.fatherOccupation,
      updates.fatherContact,
      updates.motherName,
      updates.motherOccupation,
      updates.motherContact,
      updates.guardianName,
      updates.guardianOccupation,
      updates.guardianContact,
      updates.guardianRelation,
      updates.parentName,
      updates.parentContact,
      updates.parentAddress,
      updates.emergencyName,
      updates.emergencyContact,
      updates.emergencyAddress,
      updates.emergencyRelation,
      updates.status,
      updates.reviewedAt,
      updates.reviewNote,
      req.params.studentId,
    ],
  );
  res.json(updates);
});

app.post("/api/students/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  const student = await get(db, "SELECT * FROM students WHERE LOWER(email) = LOWER(?) AND password = ?", [email, password]);
  if (!student) return res.status(401).json({ error: "Invalid credentials" });
  res.json(student);
});

app.get("/api/grades", async (req, res) => {
  const { subjectId, studentId } = req.query;
  const conditions = [];
  const params = [];
  if (subjectId) {
    conditions.push("g.subjectId = ?");
    params.push(String(subjectId));
  }
  if (studentId) {
    conditions.push("g.studentId = ?");
    params.push(String(studentId));
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await all(
    db,
    `SELECT g.*, s.code as subjectCode, s.title as subjectTitle, st.firstName as studentFirstName, st.lastName as studentLastName
     FROM grades g
     JOIN subjects s ON s.id = g.subjectId
     JOIN students st ON st.studentId = g.studentId
     ${where}
     ORDER BY g.submittedAt DESC`,
    params,
  );
  res.json(rows);
});

app.post("/api/grades", async (req, res) => {
  const { studentId, subjectId, grade, remarks } = req.body;
  if (!studentId || !subjectId || grade === undefined) {
    return res.status(400).json({ error: "studentId, subjectId, and grade are required" });
  }
  const existing = await get(db, "SELECT * FROM grades WHERE studentId = ? AND subjectId = ?", [studentId, subjectId]);
  if (existing) {
    await run(
      db,
      `UPDATE grades SET grade = ?, remarks = ?, submittedAt = ? WHERE id = ?`,
      [Number(grade), remarks || null, Date.now(), existing.id],
    );
    const updated = await get(db, "SELECT * FROM grades WHERE id = ?", [existing.id]);
    return res.json(updated);
  }
  const entry = {
    id: crypto.randomUUID(),
    studentId: String(studentId),
    subjectId: String(subjectId),
    grade: Number(grade),
    remarks: remarks ? String(remarks).trim() : null,
    submittedAt: Date.now(),
  };
  await run(
    db,
    `INSERT INTO grades (id, studentId, subjectId, grade, remarks, submittedAt) VALUES (?, ?, ?, ?, ?, ?)`,
    [entry.id, entry.studentId, entry.subjectId, entry.grade, entry.remarks, entry.submittedAt],
  );
  res.status(201).json(entry);
});

app.delete("/api/grades", async (req, res) => {
  const { studentId, subjectId } = req.query;
  if (!studentId || !subjectId) return res.status(400).json({ error: "studentId and subjectId are required" });
  await run(db, "DELETE FROM grades WHERE studentId = ? AND subjectId = ?", [String(studentId), String(subjectId)]);
  res.status(204).end();
});

app.get("/api/attendance", async (req, res) => {
  const subjectId = req.query.subjectId ? String(req.query.subjectId) : null;
  const date = req.query.date ? String(req.query.date) : null;
  if (!subjectId || !date) return res.status(400).json({ error: "subjectId and date are required" });
  const rows = await all(
    db,
    "SELECT * FROM attendance WHERE subjectId = ? AND date = ? ORDER BY studentId",
    [subjectId, date],
  );
  res.json(rows);
});

app.post("/api/attendance", async (req, res) => {
  const { studentId, subjectId, date, status } = req.body;
  if (!studentId || !subjectId || !date || !status) {
    return res.status(400).json({ error: "studentId, subjectId, date, and status are required" });
  }
  const existing = await get(
    db,
    "SELECT * FROM attendance WHERE studentId = ? AND subjectId = ? AND date = ?",
    [studentId, subjectId, date],
  );
  if (existing) {
    await run(
      db,
      "UPDATE attendance SET status = ?, updatedAt = ? WHERE id = ?",
      [String(status), Date.now(), existing.id],
    );
    const updated = await get(db, "SELECT * FROM attendance WHERE id = ?", [existing.id]);
    return res.json(updated);
  }

  const record = {
    id: crypto.randomUUID(),
    studentId: String(studentId),
    subjectId: String(subjectId),
    date: String(date),
    status: String(status),
    updatedAt: Date.now(),
  };
  await run(
    db,
    "INSERT INTO attendance (id, studentId, subjectId, date, status, updatedAt) VALUES (?, ?, ?, ?, ?, ?)",
    [record.id, record.studentId, record.subjectId, record.date, record.status, record.updatedAt],
  );
  res.status(201).json(record);
});

app.get("/api/accounts", async (req, res) => {
  let rows = await all(db, "SELECT * FROM accounts ORDER BY name");
  if (rows.length === 0) {
    const students = await all(db, "SELECT studentId, firstName, lastName, program FROM students ORDER BY lastName, firstName");
    const defaultAssessments = {
      BSCS: 45000,
      BSIT: 42000,
      BSA: 48000,
      BSEd: 38000,
      BSBA: 40000,
    };
    for (const student of students) {
      const assessed = defaultAssessments[student.program] ?? 45000;
      await run(
        db,
        "INSERT OR IGNORE INTO accounts (id, name, program, assessed, paid, balance) VALUES (?, ?, ?, ?, ?, ?)",
        [
          student.studentId,
          `${student.firstName} ${student.lastName}`,
          student.program || "",
          assessed,
          0,
          assessed,
        ],
      );
    }
    rows = await all(db, "SELECT * FROM accounts ORDER BY name");
  }
  res.json(rows);
});

app.put("/api/accounts/:studentId/pay", async (req, res) => {
  const existing = await get(db, "SELECT * FROM accounts WHERE id = ?", [req.params.studentId]);
  if (!existing) {
    return res.status(404).json({ error: "Account not found" });
  }
  await run(db, "UPDATE accounts SET paid = assessed, balance = 0 WHERE id = ?", [req.params.studentId]);
  const updated = await get(db, "SELECT * FROM accounts WHERE id = ?", [req.params.studentId]);
  res.json(updated);
});

app.get("/api/clearances", async (req, res) => {
  const studentId = req.query.studentId ? String(req.query.studentId) : null;
  const semester = req.query.semester ? String(req.query.semester) : null;
  const conditions = [];
  const params = [];
  if (studentId) {
    conditions.push("studentId = ?");
    params.push(studentId);
  }
  if (semester) {
    conditions.push("semester = ?");
    params.push(semester);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await all(
    db,
    `SELECT * FROM clearances ${where} ORDER BY issuedAt DESC`,
    params,
  );
  res.json(rows);
});

app.post("/api/clearances", async (req, res) => {
  const { studentId, issuedBy, semester } = req.body;
  if (!studentId || !issuedBy || !semester) {
    return res.status(400).json({ error: "studentId, issuedBy, and semester are required" });
  }

  const account = await get(db, "SELECT * FROM accounts WHERE id = ?", [studentId]);
  if (!account) {
    return res.status(404).json({ error: "Account not found" });
  }
  if (account.balance > 0) {
    return res.status(400).json({ error: "Account balance must be zero to issue clearance" });
  }

  const existing = await get(
    db,
    "SELECT * FROM clearances WHERE studentId = ? AND semester = ? AND status = 'issued'",
    [studentId, semester],
  );
  if (existing) {
    return res.status(400).json({ error: "Clearance already issued for this semester" });
  }

  const student = await get(db, "SELECT * FROM students WHERE studentId = ?", [studentId]);
  const entry = {
    id: crypto.randomUUID(),
    studentId: String(studentId),
    studentName: student ? `${student.firstName} ${student.lastName}` : account.name,
    program: account.program || "",
    amountCleared: account.paid,
    referenceNumber: `FC-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`,
    issuedAt: new Date().toISOString(),
    issuedBy: String(issuedBy),
    semester: String(semester),
    status: "issued",
    createdAt: new Date().toISOString(),
  };
  await run(
    db,
    `INSERT INTO clearances (id, studentId, studentName, program, amountCleared, referenceNumber, issuedAt, issuedBy, semester, status, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.id,
      entry.studentId,
      entry.studentName,
      entry.program,
      entry.amountCleared,
      entry.referenceNumber,
      entry.issuedAt,
      entry.issuedBy,
      entry.semester,
      entry.status,
      entry.createdAt,
    ],
  );
  res.status(201).json(entry);
});

app.patch("/api/clearances/:id", async (req, res) => {
  const existing = await get(db, "SELECT * FROM clearances WHERE id = ?", [req.params.id]);
  if (!existing) return res.status(404).json({ error: "Clearance not found" });
  const status = req.body.status ? String(req.body.status) : existing.status;
  await run(db, "UPDATE clearances SET status = ? WHERE id = ?", [status, req.params.id]);
  const updated = await get(db, "SELECT * FROM clearances WHERE id = ?", [req.params.id]);
  res.json(updated);
});

app.get("/api/payments", async (req, res) => {
  const studentId = req.query.studentId ? String(req.query.studentId) : null;
  const rows = studentId
    ? await all(db, "SELECT * FROM payments WHERE studentId = ? ORDER BY createdAt DESC", [studentId])
    : await all(db, "SELECT * FROM payments ORDER BY createdAt DESC");
  res.json(rows);
});

app.post("/api/payments", async (req, res) => {
  const { studentId, amount, checkoutUrl, referenceNumber, status, description, createdAt } = req.body;
  if (!studentId || amount === undefined || !checkoutUrl || !referenceNumber || !status) {
    return res.status(400).json({ error: "studentId, amount, checkoutUrl, referenceNumber, and status are required" });
  }

  const entry = {
    id: crypto.randomUUID(),
    studentId: String(studentId),
    amount: Number(amount),
    checkoutUrl: String(checkoutUrl),
    referenceNumber: String(referenceNumber),
    status: String(status),
    description: String(description || ""),
    createdAt: String(createdAt || new Date().toISOString()),
    updatedAt: new Date().toISOString(),
  };
  await run(
    db,
    `INSERT INTO payments (id, studentId, amount, checkoutUrl, referenceNumber, status, description, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.id,
      entry.studentId,
      entry.amount,
      entry.checkoutUrl,
      entry.referenceNumber,
      entry.status,
      entry.description,
      entry.createdAt,
      entry.updatedAt,
    ],
  );
  res.status(201).json(entry);
});

app.put("/api/payments/:id", async (req, res) => {
  const existing = await get(db, "SELECT * FROM payments WHERE id = ?", [req.params.id]);
  if (!existing) return res.status(404).json({ error: "Payment not found" });
  const status = req.body.status ? String(req.body.status) : existing.status;
  const updatedAt = new Date().toISOString();
  await run(db, "UPDATE payments SET status = ?, updatedAt = ? WHERE id = ?", [status, updatedAt, req.params.id]);
  const updated = await get(db, "SELECT * FROM payments WHERE id = ?", [req.params.id]);
  res.json(updated);
});

// Notifications endpoints
app.get("/api/notifications", async (req, res) => {
  const userId = req.query.userId ? String(req.query.userId) : null;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const rows = await all(
    db,
    "SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC",
    [userId],
  );
  res.json(rows);
});

app.post("/api/notifications", async (req, res) => {
  const { userId, type, title, message, relatedId } = req.body;
  if (!userId || !type || !title || !message) {
    return res.status(400).json({ error: "userId, type, title, and message are required" });
  }

  const notification = {
    id: crypto.randomUUID(),
    userId: String(userId),
    type: String(type),
    title: String(title).trim(),
    message: String(message).trim(),
    read: 0,
    createdAt: Date.now(),
    relatedId: relatedId ? String(relatedId) : null,
  };

  await run(
    db,
    `INSERT INTO notifications (id, userId, type, title, message, read, createdAt, relatedId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      notification.id,
      notification.userId,
      notification.type,
      notification.title,
      notification.message,
      notification.read,
      notification.createdAt,
      notification.relatedId,
    ],
  );

  res.status(201).json(notification);
});

app.patch("/api/notifications/:id/read", async (req, res) => {
  const notification = await get(db, "SELECT * FROM notifications WHERE id = ?", [req.params.id]);
  if (!notification) return res.status(404).json({ error: "Notification not found" });

  await run(db, "UPDATE notifications SET read = 1 WHERE id = ?", [req.params.id]);
  const updated = await get(db, "SELECT * FROM notifications WHERE id = ?", [req.params.id]);
  res.json(updated);
});

app.delete("/api/notifications", async (req, res) => {
  const userId = req.query.userId ? String(req.query.userId) : null;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  await run(db, "DELETE FROM notifications WHERE userId = ?", [userId]);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`BWEST backend listening on http://localhost:${PORT}`);
});
