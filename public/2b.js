const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const studentSchema = new mongoose.Schema({
  student_name: String,
  usn: String,
  semester: Number,
  exam_fee: {
    type: Number,
    default: 0   // 🔹 ALWAYS PENDING INITIALLY
  }
});

const Student = mongoose.model("Student", studentSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Student Exam Fee</title>
</head>
<body>

<h2>Student Exam Fee Form</h2>

<form method="POST" action="/add">
  <input name="student_name" placeholder="Student Name" required><br><br>
  <input name="usn" placeholder="USN" required><br><br>
  <input name="semester" type="number" placeholder="Semester" required><br><br>
  <button type="submit">Submit (Fee Pending)</button>
</form>

<hr>

<form method="POST" action="/delete-unpaid">
  <button type="submit">Delete Students With Pending Fee</button>
</form>

<hr>

<form method="GET" action="/show">
  <button type="submit">Show Students</button>
</form>

</body>
</html>
`);
});

/* ---------- Add Student (Fee Always Pending) ---------- */
app.post("/add", async (req, res) => {
  const student = new Student({
    student_name: req.body.student_name,
    usn: req.body.usn,
    semester: req.body.semester,
    exam_fee: 0   // 🔹 FORCE PENDING
  });

  await student.save();
  res.redirect("/");
});

/* ---------- Show Students (From Database) ---------- */
app.get("/show", async (req, res) => {

  const students = await Student.find();

  let rows = students.map(s => `
    <tr>
      <td>${s.student_name}</td>
      <td>${s.usn}</td>
      <td>${s.semester}</td>
      <td>${s.exam_fee === 0 ? "Pending" : s.exam_fee}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Student List</title>
</head>
<body>

<h2>Student Details</h2>

<table border="1" cellpadding="5">
  <tr>
    <th>Name</th>
    <th>USN</th>
    <th>Semester</th>
    <th>Exam Fee</th>
  </tr>
  ${rows || "<tr><td colspan='4'>No Students Found</td></tr>"}
</table>

<br>
<a href="/">Go Back</a>

</body>
</html>
`);
});

/* ---------- Delete Students With Pending Fee ---------- */
app.post("/delete-unpaid", async (req, res) => {
  await Student.deleteMany({
    $or: [
      { exam_fee: 0 },
      { exam_fee: null }
    ]
  });

  res.redirect("/");
});

/* ---------- Start Server ---------- */
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
