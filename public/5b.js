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
    name: String,
    usn: String,
    department: String,
    grade: String
});

const Student = mongoose.model("students", studentSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Student Records</title>
</head>
<body>

<h2>Add Student</h2>
<form method="POST" action="/add">
  <input name="name" placeholder="Name" required><br><br>
  <input name="usn" placeholder="USN" required><br><br>
  <input name="department" placeholder="Department" required><br><br>
  <input name="grade" placeholder="Grade" required><br><br>
  <button type="submit">Add Student</button>
</form>

<hr>

<h2>Update Grade</h2>
<form method="POST" action="/update">
  <input name="name" placeholder="Student Name" required><br><br>
  <input name="grade" placeholder="New Grade" required><br><br>
  <button type="submit">Update Grade</button>
</form>

<hr>

<form method="GET" action="/display">
  <button type="submit">Display All Students</button>
</form>

</body>
</html>
`);
});

/* ---------- Store Student ---------- */
app.post("/add", async (req, res) => {
    const student = new Student({
        name: req.body.name,
        usn: req.body.usn,
        department: req.body.department,
        grade: req.body.grade
    });

    await student.save();
    res.redirect("/");
});

/* ---------- Update Grade by Name (PUT functionality) ---------- */
app.post("/update", async (req, res) => {
    const updated = await Student.findOneAndUpdate(
        { name: req.body.name },
        { grade: req.body.grade }
    );

    if (!updated) {
        return res.send("Student not found <br><a href='/'>Go Back</a>");
    }

    res.redirect("/display");
});

/* ---------- Display All Students (GET) ---------- */
app.get("/display", async (req, res) => {
    const students = await Student.find();

    let rows = students.map(s => `
    <tr>
      <td>${s.name}</td>
      <td>${s.usn}</td>
      <td>${s.department}</td>
      <td>${s.grade}</td>
    </tr>
  `).join("");

    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>All Students</title>
</head>
<body>

<h2>Student Records</h2>

<table border="1" cellpadding="5">
  <tr>
    <th>Name</th>
    <th>USN</th>
    <th>Department</th>
    <th>Grade</th>
  </tr>
  ${rows || "<tr><td colspan='4'>No Records Found</td></tr>"}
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
