const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/HR")
  .then(() => console.log("MongoDB Connected to HR database"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const employeeSchema = new mongoose.Schema({
  emp_name: String,
  email: String,
  phone: String,
  hire_date: String,
  job_title: String,
  salary: Number
});

const Employee = mongoose.model("employees", employeeSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>HR Employee Management</title>
</head>
<body>

<h2>Add Employee</h2>

<form method="POST" action="/add">
  <input name="emp_name" placeholder="Employee Name" required><br><br>
  <input name="email" placeholder="Email" required><br><br>
  <input name="phone" placeholder="Phone" required><br><br>
  <input name="hire_date" type="date" required><br><br>
  <input name="job_title" placeholder="Job Title" required><br><br>
  <input name="salary" type="number" placeholder="Salary" required><br><br>
  <button type="submit">Save Employee</button>
</form>

<hr>

<form method="GET" action="/display">
  <button type="submit">Display Employees with Salary > 50000</button>
</form>

</body>
</html>
`);
});

/* ---------- Store Employee Data ---------- */
app.post("/add", async (req, res) => {
  const emp = new Employee({
    emp_name: req.body.emp_name,
    email: req.body.email,
    phone: req.body.phone,
    hire_date: req.body.hire_date,
    job_title: req.body.job_title,
    salary: req.body.salary
  });

  await emp.save();
  res.send("Employee stored successfully <br><br><a href='/'>Go Back</a>");
});

/* ---------- Display Employees with Salary > 50000 ---------- */
app.get("/display", async (req, res) => {
  const employees = await Employee.find({ salary: { $gt: 50000 } });

  let rows = employees.map(e => `
    <tr>
      <td>${e.emp_name}</td>
      <td>${e.email}</td>
      <td>${e.phone}</td>
      <td>${e.hire_date}</td>
      <td>${e.job_title}</td>
      <td>${e.salary}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Employee List</title>
</head>
<body>

<h2>Employees with Salary > 50000</h2>

<table border="1" cellpadding="5">
  <tr>
    <th>Name</th>
    <th>Email</th>
    <th>Phone</th>
    <th>Hire Date</th>
    <th>Job Title</th>
    <th>Salary</th>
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
