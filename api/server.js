const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Generate 100 sample products
const products = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: `Product ${i + 1}`,
  currentInventory: Math.floor(Math.random() * 50),
  avgSalesPerWeek: Math.floor(Math.random() * 60),
  leadTimeDays: Math.floor(Math.random() * 7) + 1,
}));

// API endpoint
app.get("/products", (req, res) => {
  res.json(products);
});

app.listen(PORT, () => {
  console.log(`Inventory API running on http://localhost:${PORT}`);
});
