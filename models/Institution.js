const mongoose = require("mongoose");

const programSchema = new mongoose.Schema({
  name: { type: String, required: true },
  intake: { type: String, required: true },
  deadline: { type: String, required: true },
  duration: { type: String, required: true },
  degree: { type: String, required: true },
  subjects: [{ type: String, required: true }],
});

const scholarshipSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amount: { type: String, required: true },
});

const institutionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // Institution name
    location: { type: String, required: true },
    establishedYear: { type: Number }, // Optional
    website: { type: String },
    image: { type: String }, // Institution image URL

    programs: [programSchema],

    requirements: [{ type: String }],

    scholarships: [scholarshipSchema],

    facilities: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Institution", institutionSchema);
