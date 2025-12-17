const express = require("express");
const app = express();

/* ---------- Custom Middleware 1: Logger ---------- */
function logger(req, res, next) {
  const time = new Date().toLocaleString();
  console.log(`Request URL: ${req.url} | Time: ${time}`);
  next(); // pass control to next middleware
}

/* ---------- Custom Middleware 2: Visitor Counter ---------- */
let visitorCount = 0;

function visitorCounter(req, res, next) {
  visitorCount++;
  console.log(`Visitor Count: ${visitorCount}`);
  next(); // pass control
}

/* ---------- Use Middleware ---------- */
app.use(logger);
app.use(visitorCounter);

/* ---------- Route ---------- */
app.get("/", (req, res) => {
  res.send(`
    <h2>Welcome to the Website</h2>
    <p>You are visitor number: ${visitorCount}</p>
  `);
});

/* ---------- Start Server ---------- */
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
