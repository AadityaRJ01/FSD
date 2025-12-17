const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/attendanceDB")
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const studentSchema = new mongoose.Schema({
    student_id: String,
    name: String,
    course: String,
    total_attendance: Number,
    classes_attended: Number,
    attendance_percentage: Number
});

const Student = mongoose.model("students", studentSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Attendance Management</title>
</head>
<body>

<h2>Add Student Attendance</h2>

<form method="POST" action="/add">
  <input name="student_id" placeholder="Student ID" required><br><br>
  <input name="name" placeholder="Name" required><br><br>
  <input name="course" placeholder="Course" required><br><br>
  <input name="total_attendance" type="number" placeholder="Total Classes" required><br><br>
  <input name="classes_attended" type="number" placeholder="Classes Attended" required><br><br>
  <button type="submit">Submit</button>
</form>

<hr>

<form method="GET" action="/low-attendance">
  <button type="submit">Display Students with Attendance Below 75%</button>
</form>

</body>
</html>
`);
});

/* ---------- POST: Add Student & Calculate Attendance ---------- */
app.post("/add", async (req, res) => {
    const total = Number(req.body.total_attendance);
    const attended = Number(req.body.classes_attended);

    // 🔹 Attendance Percentage Calculation
    const percentage = (attended / total) * 100;

    const student = new Student({
        student_id: req.body.student_id,
        name: req.body.name,
        course: req.body.course,
        total_attendance: total,
        classes_attended: attended,
        attendance_percentage: percentage
    });

    await student.save();
    res.send("Student attendance stored successfully <br><br><a href='/'>Go Back</a>");
});

/* ---------- GET: Students with Attendance < 75% ---------- */
app.get("/low-attendance", async (req, res) => {
    const students = await Student.find({
        attendance_percentage: { $lt: 75 }
    });

    let rows = students.map(s => `
    <tr>
      <td>${s.student_id}</td>
      <td>${s.name}</td>
      <td>${s.course}</td>
      <td>${s.total_attendance}</td>
      <td>${s.classes_attended}</td>
      <td>${s.attendance_percentage.toFixed(2)}%</td>
    </tr>
  `).join("");

    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Low Attendance Students</title>
</head>
<body>

<h2>Students with Attendance Below 75%</h2>

<table border="1" cellpadding="5">
<tr>
  <th>ID</th>
  <th>Name</th>
  <th>Course</th>
  <th>Total Classes</th>
  <th>Attended</th>
  <th>Attendance %</th>
</tr>
${rows || "<tr><td colspan='6'>No Records Found</td></tr>"}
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
