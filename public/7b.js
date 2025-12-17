const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/courseDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const enrollmentSchema = new mongoose.Schema({
  student_id: String,
  name: String,
  course_name: String,
  duration: String,
  status: {
    type: String,
    default: "active"
  }
});

const Enrollment = mongoose.model("enrollments", enrollmentSchema);

/* ---------- Render Main Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<body>

<h2>Enroll Student</h2>
<form method="POST" action="/add">
  <input name="student_id" placeholder="Student ID" required><br><br>
  <input name="name" placeholder="Name" required><br><br>
  <input name="course_name" placeholder="Course Name" required><br><br>
  <input name="duration" placeholder="Duration" required><br><br>
  <button type="submit">Enroll</button>
</form>

<hr>

<form method="GET" action="/active">
  <button type="submit">Display Active Enrollments</button>
</form>

<form method="GET" action="/completed">
  <button type="submit">Display Completed Enrollments</button>
</form>

<hr>

<h3>Update Status to Completed</h3>
<form method="POST" action="/update">
  <input name="student_id" placeholder="Student ID"><br><br>
  <input name="course_name" placeholder="Course Name"><br><br>
  <button type="submit">Mark Completed</button>
</form>

</body>
</html>
`);
});

/* ---------- Add Enrollment ---------- */
app.post("/add", async (req, res) => {
  await Enrollment.create({
    student_id: req.body.student_id,
    name: req.body.name,
    course_name: req.body.course_name,
    duration: req.body.duration,
    status: "active"
  });
  res.redirect("/");
});

/* ---------- Update Status ---------- */
app.post("/update", async (req, res) => {
  const query = req.body.student_id
    ? { student_id: req.body.student_id }
    : { course_name: req.body.course_name };

  await Enrollment.updateMany(query, { status: "completed" });
  res.redirect("/");
});

/* ---------- Display ACTIVE ---------- */
app.get("/active", async (req, res) => {
  const data = await Enrollment.find({ status: "active" });
  renderTable(res, "Active Enrollments", data);
});

/* ---------- Display COMPLETED ---------- */
app.get("/completed", async (req, res) => {
  const data = await Enrollment.find({ status: "completed" });
  renderTable(res, "Completed Enrollments", data);
});

/* ---------- Helper to Render Table ---------- */
function renderTable(res, title, data) {
  const rows = data.map(d => `
    <tr>
      <td>${d.student_id}</td>
      <td>${d.name}</td>
      <td>${d.course_name}</td>
      <td>${d.duration}</td>
      <td>${d.status}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<body>

<h2>${title}</h2>

<table border="1" cellpadding="5">
<tr>
  <th>Student ID</th>
  <th>Name</th>
  <th>Course</th>
  <th>Duration</th>
  <th>Status</th>
</tr>
${rows || "<tr><td colspan='5'>No Records Found</td></tr>"}
</table>

<br><a href="/">Go Back</a>

</body>
</html>
`);
}

/* ---------- Start Server ---------- */
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
