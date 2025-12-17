const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* ---------- MongoDB Connection ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/productDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ---------- Schema & Model ---------- */
const productSchema = new mongoose.Schema({
  product_id: String,
  name: String,
  price: Number,
  discount: Number,
  stock: Number,
  final_price: Number
});

const Product = mongoose.model("products", productSchema);

/* ---------- Render HTML Page ---------- */
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Product Management</title>
</head>
<body>

<h2>Add Product</h2>
<form method="POST" action="/add">
  <input name="product_id" placeholder="Product ID" required><br><br>
  <input name="name" placeholder="Product Name" required><br><br>
  <input name="price" type="number" placeholder="Price" required><br><br>
  <input name="discount" type="number" placeholder="Discount (%)" required><br><br>
  <input name="stock" type="number" placeholder="Stock" required><br><br>
  <button type="submit">Add Product</button>
</form>

<hr>

<form method="GET" action="/cheap-products">
  <button type="submit">Display Products with Final Price < ₹1000</button>
</form>

</body>
</html>
`);
});

/* ---------- POST: Add Product & Calculate Final Price ---------- */
app.post("/add", async (req, res) => {
  const price = Number(req.body.price);
  const discount = Number(req.body.discount);

  // 🔹 Final Price Calculation
  const finalPrice = price - (price * discount / 100);

  const product = new Product({
    product_id: req.body.product_id,
    name: req.body.name,
    price: price,
    discount: discount,
    stock: req.body.stock,
    final_price: finalPrice
  });

  await product.save();
  res.send("Product stored successfully with Final Price calculated <br><br><a href='/'>Go Back</a>");
});

/* ---------- GET: Display Products with Final Price < 1000 ---------- */
app.get("/cheap-products", async (req, res) => {
  const products = await Product.find({ final_price: { $lt: 1000 } });

  let rows = products.map(p => `
    <tr>
      <td>${p.product_id}</td>
      <td>${p.name}</td>
      <td>${p.price}</td>
      <td>${p.discount}</td>
      <td>${p.stock}</td>
      <td>${p.final_price}</td>
    </tr>
  `).join("");

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Affordable Products</title>
</head>
<body>

<h2>Products with Final Price < ₹1000</h2>

<table border="1" cellpadding="5">
<tr>
  <th>ID</th>
  <th>Name</th>
  <th>Price</th>
  <th>Discount (%)</th>
  <th>Stock</th>
  <th>Final Price</th>
</tr>
${rows || "<tr><td colspan='6'>No Products Found</td></tr>"}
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
