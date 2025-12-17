const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://localhost:27017/complaintDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const complaintSchema = new mongoose.Schema({
  complaintId: String,
  userName: String,
  issue: String,
  status: {
    type: String,
    default: "Pending"
  }
});

const Complaint = mongoose.model("Complaint", complaintSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Complaint Management</title>
</head>
<body>

<h2>Submit Complaint</h2>
<input id="cid" placeholder="Complaint ID"><br><br>
<input id="uname" placeholder="User Name"><br><br>
<input id="issue" placeholder="Issue"><br><br>
<button onclick="submitComplaint()">Submit</button>

<hr>

<h2>Update Complaint Status</h2>
<input id="uid" placeholder="Complaint ID"><br><br>
<input id="cstatus" placeholder="Status"><br><br>
<button onclick="updateStatus()">Update</button>

<hr>

<h2>All Complaints</h2>
<button onclick="getAll()">View All Complaints</button>

<pre id="output"></pre>

<script>
function submitComplaint() {
  fetch("/complaints", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      complaintId: cid.value,
      userName: uname.value,
      issue: issue.value
    })
  })
  .then(res => res.json())
  .then(data => alert(data.message));
}

function updateStatus() {
  fetch("/complaints/" + uid.value, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      status: cstatus.value
    })
  })
  .then(res => res.json())
  .then(data => alert(data.message));
}

/* 🔹 CHANGED FUNCTION */
function getAll() {
  fetch("/complaints")
    .then(res => res.json())
    .then(data => {
      output.innerText = JSON.stringify(data, null, 2);
    });
}
</script>

</body>
</html>
`);
});

/* ---------- Submit Complaint ---------- */
app.post("/complaints", async (req, res) => {
  const complaint = new Complaint({
    complaintId: req.body.complaintId,
    userName: req.body.userName,
    issue: req.body.issue,
    status: "Pending"
  });

  await complaint.save();
  res.json({ message: "Complaint submitted successfully" });
});

/* ---------- Update Status ---------- */
app.put("/complaints/:id", async (req, res) => {
  const updated = await Complaint.findOneAndUpdate(
    { complaintId: req.params.id },
    { status: req.body.status },
    { new: true }
  );

  if (!updated) {
    return res.json({ message: "Complaint not found" });
  }

  res.json({ message: "Complaint status updated" });
});

/* 🔹 NEW ROUTE: GET ALL COMPLAINTS */
app.get("/complaints", async (req, res) => {
  const allComplaints = await Complaint.find();
  res.json(allComplaints);
});

/* ---------- Start Server ---------- */
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
