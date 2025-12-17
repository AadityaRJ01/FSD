const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/hospitalDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const hospitalSchema = new mongoose.Schema({
  hospital_id: String,
  name: String,
  location: String,
  total_beds: Number,
  occupied_beds: Number
});

const Hospital = mongoose.model("hospitals", hospitalSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Hospital Management</title>
</head>
<body>

<h2>Add Hospital</h2>
<form method="POST" action="/add">
  <input name="hospital_id" placeholder="Hospital ID" required><br><br>
  <input name="name" placeholder="Hospital Name" required><br><br>
  <input name="location" placeholder="Location" required><br><br>
  <input name="total_beds" type="number" placeholder="Total Beds" required><br><br>
  <input name="occupied_beds" type="number" placeholder="Occupied Beds" required><br><br>
  <button type="submit">Save Hospital</button>
</form>

<hr>

<h2>Admit Patient</h2>
<form method="POST" action="/admit">
  <input name="hospital_id" placeholder="Hospital ID" required><br><br>
  <button type="submit">Admit Patient</button>
</form>

<hr>

<form method="GET" action="/low-beds">
  <button type="submit">Show Hospitals With Less Than 10 Available Beds</button>
</form>

</body>
</html>
`);
});

/* ---------- Store Hospital Data ---------- */
app.post("/add", async (req, res) => {
  const hospital = new Hospital({
    hospital_id: req.body.hospital_id,
    name: req.body.name,
    location: req.body.location,
    total_beds: req.body.total_beds,
    occupied_beds: req.body.occupied_beds
  });

  await hospital.save();
  res.redirect("/");
});

/* ---------- Admit Patient (Increment Occupied Beds) ---------- */
app.post("/admit", async (req, res) => {
  const hospital = await Hospital.findOne({ hospital_id: req.body.hospital_id });

  if (!hospital) {
    return res.send("Hospital not found <br><a href='/'>Go Back</a>");
  }

  hospital.occupied_beds += 1;
  await hospital.save();

  res.send("Patient admitted successfully <br><br><a href='/'>Go Back</a>");
});

/* ---------- Display Hospitals With Available Beds < 10 ---------- */
app.get("/low-beds", async (req, res) => {
  const hospitals = await Hospital.find({
    $expr: {
      $lt: [
        { $subtract: ["$total_beds", "$occupied_beds"] },
        10
      ]
    }
  });

  let rows = hospitals.map(h => `
    <tr>
      <td>${h.hospital_id}</td>
      <td>${h.name}</td>
      <td>${h.location}</td>
      <td>${h.total_beds}</td>
      <td>${h.occupied_beds}</td>
      <td>${h.total_beds - h.occupied_beds}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Low Bed Availability</title>
</head>
<body>

<h2>Hospitals With Available Beds < 10</h2>

<table border="1" cellpadding="5">
<tr>
  <th>ID</th>
  <th>Name</th>
  <th>Location</th>
  <th>Total Beds</th>
  <th>Occupied Beds</th>
  <th>Available Beds</th>
</tr>
${rows || "<tr><td colspan='6'>No Hospitals Found</td></tr>"}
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
