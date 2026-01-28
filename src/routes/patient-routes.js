const express = require("express");
const router = express.Router();
const Patient = require("../models/Patient");

// GET : tous les patients
router.get("/", async (req, res) => {
  try {
    const patients = await Patient.find();
    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des patients",
      error: error.message
    });
  }
});


// GET : patient par ID
router.get("/:id", async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient non trouvé"
      });
    }

    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "ID patient invalide",
      error: error.message
    });
  }
});

// GET : recherche par nom
router.get("/name/:name", async (req, res) => {
  try {
    const patients = await Patient.find({
      Name: { $regex: req.params.name, $options: "i" }
    });

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});


// POST : ajouter un patient
router.post("/", async (req, res) => {
  try {
    const patient = new Patient(req.body);
    await patient.save();

    res.status(201).json({
      success: true,
      data: patient
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la création du patient",
      error: error.message
    });
  }
});


// PUT : modifier un patient
router.put("/:id", async (req, res) => {
  try {
    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient non trouvé"
      });
    }

    res.status(200).json({
      success: true,
      data: updatedPatient
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour du patient",
      error: error.message
    });
  }
});


// DELETE : supprimer un patient
router.delete("/:id", async (req, res) => {
  try {
    const deletedPatient = await Patient.findByIdAndDelete(req.params.id);

    if (!deletedPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient non trouvé"
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient supprimé avec succès"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la suppression du patient",
      error: error.message
    });
  }
});



module.exports = router;
