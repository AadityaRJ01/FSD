const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/studentFilterDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const studentSchema = new mongoose.Schema({
  user_name: String,
  branch: String,
  semester: Number
});

const Student = mongoose.model("students", studentSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Student Details</title>
</head>
<body>

<h2>Add Student</h2>

<form method="POST" action="/add">
  <input name="user_name" placeholder="User Name" required><br><br>
  <input name="branch" placeholder="Branch" required><br><br>
  <input name="semester" type="number" placeholder="Semester" required><br><br>
  <button type="submit">Add Student</button>
</form>

<hr>

<form method="GET" action="/cse6">
  <button type="submit">Display CSE 6th Semester Students</button>
</form>

</body>
</html>
`);
});

/* ---------- Store Student Data ---------- */
app.post("/add", async (req, res) => {
  const student = new Student({
    user_name: req.body.user_name,
    branch: req.body.branch,
    semester: req.body.semester
  });

  await student.save();
  res.send("Student data stored successfully <br><br><a href='/'>Go Back</a>");
});

/* ---------- GET: Display CSE 6th Semester Students ---------- */
app.get("/cse6", async (req, res) => {
  const students = await Student.find({
    branch: "CSE",
    semester: 6
  });

  let rows = students.map(s => `
    <tr>
      <td>${s.user_name}</td>
      <td>${s.branch}</td>
      <td>${s.semester}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>CSE 6th Semester Students</title>
</head>
<body>

<h2>CSE Branch - 6th Semester Students</h2>

<table border="1" cellpadding="5">
  <tr>
    <th>User Name</th>
    <th>Branch</th>
    <th>Semester</th>
  </tr>
  ${rows || "<tr><td colspan='3'>No Records Found</td></tr>"}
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
