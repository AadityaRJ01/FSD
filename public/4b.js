const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/internshipDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema ---------- */
const internshipSchema = new mongoose.Schema({
  student_id: String,
  name: String,
  company: String,
  duration: String,
  status: {
    type: String,
    default: "Ongoing"
  }
});

const Internship = mongoose.model("internships", internshipSchema);

/* ---------- HOME PAGE ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<body>

<h2>Add Internship</h2>
<form method="POST" action="/add">
  <input name="student_id" placeholder="Student ID" required><br><br>
  <input name="name" placeholder="Student Name" required><br><br>
  <input name="company" placeholder="Company Name" required><br><br>
  <input name="duration" placeholder="Duration" required><br><br>
  <button type="submit">Add Internship</button>
</form>

<hr>

<h2>Update Status</h2>
<form method="POST" action="/update">
  <input name="student_id" placeholder="Student ID" required><br><br>
  <button type="submit">Mark as Completed</button>
</form>

<hr>

<form method="GET" action="/display">
  <button type="submit">Display All Internships</button>
</form>

</body>
</html>
`);
});

/* ---------- ADD INTERNSHIP ---------- */
app.post("/add", async (req, res) => {
  await Internship.create({
    student_id: req.body.student_id,
    name: req.body.name,
    company: req.body.company,
    duration: req.body.duration,
    status: "Ongoing"
  });

  res.redirect("/");
});

/* ---------- UPDATE STATUS ---------- */
app.post("/update", async (req, res) => {
  const result = await Internship.findOneAndUpdate(
    { student_id: req.body.student_id },
    { status: "Completed" }
  );

  if (!result) {
    return res.send("Student ID not found <br><a href='/'>Go Back</a>");
  }

  res.redirect("/display");
});

/* ---------- DISPLAY ALL ---------- */
app.get("/display", async (req, res) => {
  const interns = await Internship.find();

  let rows = interns.map(i => `
    <tr>
      <td>${i.student_id}</td>
      <td>${i.name}</td>
      <td>${i.company}</td>
      <td>${i.duration}</td>
      <td>${i.status}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<body>

<h2>All Internship Records</h2>

<table border="1" cellpadding="5">
<tr>
  <th>Student ID</th>
  <th>Name</th>
  <th>Company</th>
  <th>Duration</th>
  <th>Status</th>
</tr>
${rows || "<tr><td colspan='5'>No Records</td></tr>"}
</table>

<br>
<a href="/">Go Back</a>

</body>
</html>
`);
});

/* ---------- SERVER ---------- */
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
