const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    Name: {
      type: String,
      required: true
    },

    Age: {
      type: Number,
      required: true
    },

    Gender: {
      type: String,
      enum: ["Male", "Female"]
    },

    'Blood Type': {
      type: String
    },

   'Medical Condition': {
      type: String
    },

    'Date of Admission': {
      type: Date
    },

    Doctor: {
      type: String
    },

    Hospital: {
      type: String
    },

    'Insurance Provider': {
      type: String
    },

    'Billing Amount': {
      type: Number
    },

    'Room Number': {
      type: Number
    },

    'Admission Type': {
      type: String,
      enum: ["Urgent", "Emergency", "Routine"]
    },

    'Discharge Date': {
      type: Date
    },

    Medication: {
      type: String
    },

    'Test Results': {
      type: String
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Patient", patientSchema);
