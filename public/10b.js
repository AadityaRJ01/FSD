const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/startupDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const startupSchema = new mongoose.Schema({
  startup_id: String,
  team_name: String,
  title: String,
  domain: String,
  funding_required: Number
});

const Startup = mongoose.model("startups", startupSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Startup Ideas Portal</title>
</head>
<body>

<h2>Submit Startup Idea</h2>

<form method="POST" action="/add">
  <input name="startup_id" placeholder="Startup ID" required><br><br>
  <input name="team_name" placeholder="Team Name" required><br><br>
  <input name="title" placeholder="Idea Title" required><br><br>
  <input name="domain" placeholder="Domain (Any)" required><br><br>
  <input name="funding_required" type="number" placeholder="Funding Required (Lakhs)" required><br><br>
  <button type="submit">Submit Idea</button>
</form>

<hr>

<form method="GET" action="/display">
  <button type="submit">Display All Startup Ideas</button>
</form>

</body>
</html>
`);
});

/* ---------- POST: Add Startup Idea (ANY DOMAIN) ---------- */
app.post("/add", async (req, res) => {
  const startup = new Startup({
    startup_id: req.body.startup_id,
    team_name: req.body.team_name,
    title: req.body.title,
    domain: req.body.domain.trim(),                    // any domain
    funding_required: Number(req.body.funding_required)
  });

  await startup.save();
  res.redirect("/");
});

/* ---------- GET: Display ALL Startup Ideas ---------- */
app.get("/display", async (req, res) => {
  const startups = await Startup.find();

  let rows = startups.map(s => `
    <tr>
      <td>${s.startup_id}</td>
      <td>${s.team_name}</td>
      <td>${s.title}</td>
      <td>${s.domain}</td>
      <td>${s.funding_required} Lakhs</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>All Startup Ideas</title>
</head>
<body>

<h2>All Startup Ideas (All Domains)</h2>

<table border="1" cellpadding="5">
<tr>
  <th>ID</th>
  <th>Team Name</th>
  <th>Title</th>
  <th>Domain</th>
  <th>Funding Required</th>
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
