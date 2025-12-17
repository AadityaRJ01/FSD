const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/examDB")
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const studentSchema = new mongoose.Schema({
    student_id: String,
    name: String,
    subject: String,
    marks: Number,
    eligibility_status: String
});

const Student = mongoose.model("students", studentSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Exam Management System</title>
</head>
<body>

<h2>Add Student Exam Details</h2>

<form method="POST" action="/add">
  <input name="student_id" placeholder="Student ID" required><br><br>
  <input name="name" placeholder="Student Name" required><br><br>
  <input name="subject" placeholder="Subject" required><br><br>
  <input name="marks" type="number" placeholder="Marks" required><br><br>
  <button type="submit">Submit</button>
</form>

<hr>

<form method="GET" action="/not-eligible">
  <button type="submit">Display Not Eligible Students</button>
</form>

</body>
</html>
`);
});

/* ---------- POST: Add Student & Set Eligibility ---------- */
app.post("/add", async (req, res) => {
    const marks = Number(req.body.marks);

    // 🔹 Eligibility Logic
    const status = marks < 20 ? "Not Eligible" : "Eligible";

    const student = new Student({
        student_id: req.body.student_id,
        name: req.body.name,
        subject: req.body.subject,
        marks: marks,
        eligibility_status: status
    });

    await student.save();
    res.send("Student record stored successfully <br><br><a href='/'>Go Back</a>");
});

/* ---------- GET: Display Not Eligible Students ---------- */
app.get("/not-eligible", async (req, res) => {
    const students = await Student.find({
        eligibility_status: "Not Eligible"
    });

    let rows = students.map(s => `
    <tr>
      <td>${s.student_id}</td>
      <td>${s.name}</td>
      <td>${s.subject}</td>
      <td>${s.marks}</td>
      <td>${s.eligibility_status}</td>
    </tr>
  `).join("");

    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Not Eligible Students</title>
</head>
<body>

<h2>Students Not Eligible for Exam</h2>

<table border="1" cellpadding="5">
<tr>
  <th>ID</th>
  <th>Name</th>
  <th>Subject</th>
  <th>Marks</th>
  <th>Status</th>
</tr>
${rows || "<tr><td colspan='5'>No Records Found</td></tr>"}
</table>

<br>
<a href="/">Go Back</a>

</body>
</html>
`);
});

/* ---------- Start Server ---------- */
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
