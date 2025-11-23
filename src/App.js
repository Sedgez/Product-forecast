import React, { useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";

export default function InventoryPredictor() {
  const [products, setProducts] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:5000/products");
        const data = await res.json();
        setProducts(data);

        // Add mock inventory data for prediction
        const productsWithInventory = data.map((p, i) => ({
          id: p.id,
          name: p.name,
          currentInventory: Math.floor(Math.random() * 50), // random inventory
          avgSalesPerWeek: Math.floor(Math.random() * 60), // random avg sales
          leadTimeDays: Math.floor(Math.random() * 7) + 1, // random lead time
        }));

        setProducts(productsWithInventory);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  const handlePredict = async () => {
    if (!products.length) return;

    setLoading(true);

    // Example training data
    const trainingData = tf.tensor2d([
      [20, 50, 3],
      [5, 30, 5],
      [15, 40, 4],
      [8, 60, 2],
    ]);
    const outputData = tf.tensor2d([[0], [1], [0], [1]]);

    // 1. Create model
    const model = tf.sequential();
    model.add(
      tf.layers.dense({ inputShape: [3], units: 8, activation: "relu" })
    );
    model.add(tf.layers.dense({ units: 1, activation: "sigmoid" }));

    // 2. Compile model
    model.compile({
      optimizer: "adam",
      loss: "binaryCrossentropy",
      metrics: ["accuracy"],
    });

    // 3. Train model
    await model.fit(trainingData, outputData, { epochs: 200, shuffle: true });

    // 4. Predict a new product
    const newProductsTensor = tf.tensor2d(
      products.map((p) => [
        p.currentInventory,
        p.avgSalesPerWeek,
        p.leadTimeDays,
      ])
    );
    const results = model.predict(newProductsTensor);
    const values = await results.data();

    const updatedPredictions = products.map((p, i) => ({
      ...p,
      prediction: values[i] > 0.5 ? "Reorder" : "No Reorder",
    }));

    setPredictions(updatedPredictions);
    setLoading(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Inventory Reorder Predictor</h2>
      <button onClick={handlePredict} disabled={loading}>
        {loading ? "Predicting..." : "Predict Reorders"}
      </button>

      {predictions.length > 0 && (
        <table
          border="1"
          cellPadding="8"
          style={{ marginTop: 20, width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Current Inventory</th>
              <th>Avg Sales / Week</th>
              <th>Time to Replenish(Days)</th>
              <th>Prediction</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.currentInventory}</td>
                <td>{p.avgSalesPerWeek}</td>
                <td>{p.leadTimeDays}</td>
                <td>{p.prediction}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
