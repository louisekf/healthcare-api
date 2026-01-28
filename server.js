const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const patientRoutes = require("./src/routes/patient-routes");

const hospitalRoutes = require('./src/routes/hospital-routes');

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use("/api/patients", patientRoutes);

app.use('/api', hospitalRoutes);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connecté"))
  .catch((err) => console.error("❌ Erreur MongoDB :", err));

app.get('/', (req, res) => {
  res.json({ message: 'API Healthcare is running 🚑' });
});

// Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`)
);
