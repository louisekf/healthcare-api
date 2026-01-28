const express = require("express");
const router = express.Router();
const Patient = require("../models/Patient");

//==============================================================================
// NIVEAU 1 - REQUÊTES SIMPLES (find basique)
//==============================================================================

// GET : La liste des patients par type d'admission (Urgent, Emergency, Elective)
router.get("/admission/:type", async (req, res) => {
  try {
    const patients = await Patient.find({
      "Admission Type": req.params.type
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

//Get : La liste des hopitaux
router.get("/hospitals", async (req, res) => {
  try {
    const hospitals = await Patient.find({
      "Hospital": req.params.type
    });

    res.status(200).json({
      success: true,
      count: hospitals.length,
      data: hospitals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});


// GET : La liste des patients atteints d'une condition médicale spécifique
router.get("/condition/:condition", async (req, res) => {
  try {
    const patients = await Patient.find({
      "Medical Condition": {
        $regex: req.params.condition,
        $options: "i"
      }
    });

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la recherche par condition médicale",
      error: error.message
    });
  }
});

// GET : La liste des patients suivis par un docteur spécifique
router.get("/doctor/:doctor", async (req, res) => {
  try {
    const patients = await Patient.find({
      Doctor: { $regex: req.params.doctor, $options: "i" }
    });

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la recherche par docteur",
      error: error.message
    });
  }
});

// GET : Patients par tranche d'âge
router.get("/age-range", async (req, res) => {
  try {
    const { min, max } = req.query;
    const query = {};

    if (min || max) query.Age = {};
    if (min) query.Age.$gte = parseInt(min);
    if (max) query.Age.$lte = parseInt(max);

    const patients = await Patient.find(query);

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



//==============================================================================
// NIVEAU 2 - AGRÉGATIONS SIMPLES 
//==============================================================================

// GET : Le nombre de patients par genre (Male/Female) avec l'âge moyen 
router.get('/by-gender', async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: '$Gender',
          count: { $sum: 1 },
          'age moyen': { $avg: '$Age' }
        }
      },
      {
        $project: {
          _id: 1,
          count: 1,
          'age moyen': { $round: ['$age moyen', 0] }
        }
      }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET : Le nombre de patients par fournisseur d'assurance avec le montant total et moyen des réclamations
router.get('/by-insurance', async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: '$Insurance Provider',
          totalPatients: { $sum: 1 },
          totalCoverage: { $sum: '$Billing Amount' },
          averageClaim: { $avg: '$Billing Amount' }
        }
      },
      {
        $project: {
          _id: 1,
          totalPatients: 1,
          'montant total': { $round: ['$totalCoverage', 2] },
          'moyenne des reclamations': { $round: ['$averageClaim', 2] }
        }
      },
      { $sort: { totalCoverage: -1 } }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// La liste des 10 médicaments les plus prescrits avec les conditions médicales associées
router.get('/top-medicaments', async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: '$Medication',
          prescriptionCount: { $sum: 1 },
          conditions: { $addToSet: '$Medical Condition' }
        }
      },
      { $sort: { prescriptionCount: -1 } },
      { $limit: 10 }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

//==============================================================================
// NIVEAU 3 - AGRÉGATIONS AVEC FILTRAGE
//==============================================================================

// GET : Le nombre de patients hommes et femmes atteints d'une condition médicale spécifique
router.get("/gender-by-condition/:condition", async (req, res) => {
  try {
    const condition = req.params.condition;

    const stats = await Patient.aggregate([
      {
        $match: {
          "Medical Condition": {
            $regex: condition,
            $options: "i" 
          }
        }
      },
      {
        $group: {
          _id: "$Gender",
          totalPatients: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      condition: condition,
      count: stats.length,
      data: stats
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du calcul hommes/femmes par maladie",
      error: error.message
    });
  }
});

// GET :  L'âge minimum, maximum et moyen des patients atteints d'une condition médicale spécifique
router.get("/age-range-by-condition/:condition", async (req, res) => {
  try {
    const condition = req.params.condition;

    const stats = await Patient.aggregate([
      {
        $match: {
          "Medical Condition": {
            $regex: condition,
            $options: "i"
          }
        }
      },
      {
        $group: {
          _id: "$Medical Condition",
          totalPatients: { $sum: 1 },
          minAge: { $min: "$Age" },
          maxAge: { $max: "$Age" },
          averageAge: { $avg: "$Age" }
        }
      },
      {
        $project: {
          _id: 1,
          totalPatients: 1,
          minAge: 1,
          maxAge: 1,
          "age moyen": { $round: ['$averageAge', 0] }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      condition: condition,
      data: stats
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors du calcul de la tranche d'âge par condition",
      error: error.message
    });
  }
});

// GET : Le nom et le nombre de patients des docteurs les plus sollicités
router.get("/stats/top-doctors", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const stats = await Patient.aggregate([
      {
        $group: {
          _id: "$Doctor",
          totalPatients: { $sum: 1 }
        }
      },
      { $sort: { totalPatients: -1 } },
      { $limit: limit }
    ]);

    res.json({
      success: true,
      count: stats.length,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

//==============================================================================
// NIVEAU 4 - AGRÉGATIONS COMPLEXES (multi-étapes)
//==============================================================================

// GET : Hôpitaux avec plus de 40 patients
router.get("/stats/hospitals/busy", async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: "$Hospital",
          totalPatients: { $sum: 1 }
        }
      },
      {
        $match: {
          totalPatients: { $gte: 40 }
        }
      },
      { $sort: { totalPatients: -1 } }
    ]);

    res.json({
      success: true,
      count: stats.length,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET : Le nombre de patients, l'âge minimal, maximal et moyen et la moyenne de facturation par condition médicale
router.get('/by-condition', async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: '$Medical Condition',
          count: { $sum: 1 },
          minAge: { $min: "$Age" },
          maxAge: { $max: "$Age" },
          averageAge: { $avg: "$Age" },
          averageBilling: { $avg: '$Billing Amount' }
        }
      },
      {
        $project: {
          _id: 1,
          count: 1,
          minAge: 1,
          maxAge: 1,
          "age moyen": { $round: ['$averageAge', 0] },
          averageBilling: { $round: ['$averageBilling', 2] }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET : Le nom, le nombre de patients, le revenu total et la facturation moyenne par hôpital
router.get('/by-hospital', async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: '$Hospital',
          totalPatients: { $sum: 1 },
          totalRevenue: { $sum: '$Billing Amount' },
          'facturation moyenne': { $avg: '$Billing Amount' }
        }
      },
      {
        $project: {
          _id: 1,
          totalPatients: 1,
          totalRevenue: { $round: ['$totalRevenue', 2] },
          'facturation moyenne': { $round: ['$facturation moyenne', 2] }
        }
      },
      { $sort: { totalPatients: -1 } }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET :  Le nombre total de patients, l'âge moyen, 
// la facturation totale et moyenne, ainsi que les âges min et max (vue d'ensemble)
router.get('/overview', async (req, res) => {
  try {
    const stats = await Patient.aggregate([
      {
        $group: {
          _id: null,
          totalPatients: { $sum: 1 },
          averageAge: { $avg: '$Age' },
          totalBilling: { $sum: '$Billing Amount' },
          averageBilling: { $avg: '$Billing Amount' },
          minAge: { $min: '$Age' },
          maxAge: { $max: '$Age' }
        }
      },
      {
        $project: {
          _id: 1,
          totalPatients: 1,
          averageAge: { $round: ['$averageAge', 2] },
          totalBilling: { $round: ['$totalBilling', 2] },
          averageBilling: { $round: ['$averageBilling', 2] },
          minAge: 1,
          maxAge: 1
        }
      }
    ]);

    res.json({ success: true, data: stats[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET : Résultats de tests par condition médicale
router.get("/tests-by-condition/:condition", async (req, res) => {
  try {
    const condition = req.params.condition;

    const stats = await Patient.aggregate([
      {
        $match: {
          "Medical Condition": {
            $regex: condition,
            $options: "i"
          }
        }
      },
      {
        $group: {
          _id: "$Test Results",
          totalPatients: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          testResult: "$_id",
          totalPatients: 1
        }
      },
      { $sort: { totalPatients: -1 } }
    ]);

    res.status(200).json({
      success: true,
      condition: condition,
      count: stats.length,
      data: stats
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});


//=========================================================================
//Pour une maladie donnée : 
// Liste des hôpitaux concernés + médecins associés
// Nombre de patients hommes/femmes atteints de cette maladie
//=========================================================================
router.get("/facet/condition/:condition", async (req, res) => {
  try {
    const condition = req.params.condition;

    const result = await Patient.aggregate([
      {
        $facet: {
          HopitauxMedecins: [
            {
              $match: {
                "Medical Condition": {
                  $regex: condition,
                  $options: "i"
                }
              }
            },
            {
              $group: {
                _id: "$Hospital",
                Doctors: { $addToSet: "$Doctor" }
              }
            }
          ],
          RepartitionGenre: [
            {
              $match: {
                "Medical Condition": {
                  $regex: condition,
                  $options: "i"
                }
              }
            },
            {
              $group: {
                _id: "$Gender",
                NombrePatients: { $sum: 1 }
              }
            }
          ]
        }
      }
    ]);

    res.status(200).json({
      success: true,
      condition: condition,
      data: result[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;