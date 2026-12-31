const express = require("express");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, "../data/practice-data.csv");

const ALLOWED_STATUSES = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Rejected"
];

const ALLOWED_REVIEWERS = ["HR", "Technical"];

let applications = [];

// Load CSV data
function loadCsv() {
  return new Promise((resolve, reject) => {
    const records = [];

    fs.createReadStream(DATA_FILE)
      .pipe(csv())
      .on("data", (row) => records.push(row))
      .on("end", () => {
        applications = records;
        resolve(records);
      })
      .on("error", reject);
  });
}

// Validate application data
function validateApplication(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }

  const requiredFields = [
    "application_id",
    "role",
    "status",
    "submitted_date",
    "reviewer_role"
  ];

  const missingFields = requiredFields.filter(
    (field) =>
      body[field] === undefined ||
      body[field] === null ||
      String(body[field]).trim() === ""
  );

  if (missingFields.length > 0) {
    return `Missing required fields: ${missingFields.join(", ")}`;
  }

  if (!ALLOWED_STATUSES.includes(body.status)) {
    return `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(", ")}`;
  }

  if (!ALLOWED_REVIEWERS.includes(body.reviewer_role)) {
    return "Invalid reviewer_role. Use HR or Technical";
  }

  // Validate exact date format and actual calendar date
 const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(body.submitted_date)) {
    return "submitted_date must use YYYY-MM-DD format";
  }

  const date = new Date(body.submitted_date + "T00:00:00Z");

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== body.submitted_date
  ) {
    return "Invalid calendar date";
  }

  // Check duplicate application ID
  const duplicate = applications.some(
    (item) => item.application_id === body.application_id
  );

  if (duplicate) {
    return "application_id must be unique";
  }

  return null;
}

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Recruitment Application API",
    endpoints: [
      "GET /api/applications",
      "POST /api/applications",
      "GET /api/applications/:id/status"
    ]
  });
});

// List applications
app.get("/api/applications", (req, res) => {
  const { role, status } = req.query;

  let result = [...applications];

  if (role) {
    result = result.filter(
      (item) => item.role.toLowerCase() === role.toLowerCase()
    );
  }

  if (status) {
    result = result.filter(
      (item) => item.status.toLowerCase() === status.toLowerCase()
    );
  }

  res.status(200).json({
    count: result.length,
    applications: result
  });
});

// Create application
app.post("/api/applications", (req, res) => {
  console.log("Received POST request:", req.body);

  const error = validateApplication(req.body);

  if (error) {
    console.log("Validation error:", error);

    return res.status(400).json({
      success: false,
      error: error
    });
  }

  const newApplication = {
    application_id: req.body.application_id,
    role: req.body.role,
    status: req.body.status,
    submitted_date: req.body.submitted_date,
    reviewer_role: req.body.reviewer_role
  };

  applications.push(newApplication);

  console.log("Application created:", newApplication);

  return res.status(201).json({
    success: true,
    message: "Application created successfully",
    application: newApplication
  });
});

// Get application status
app.get("/api/applications/:id/status", (req, res) => {
  const application = applications.find(
    (item) => item.application_id === req.params.id
  );

  if (!application) {
    return res.status(404).json({
      success: false,
      error: "Application not found"
    });
  }

  res.status(200).json({
    application_id: application.application_id,
    status: application.status
  });
});

// Handle invalid JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON request body"
    });
  }

  next(err);
});

// Start server after loading CSV
const PORT = process.env.PORT || 5000;

loadCsv()
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `API ready on http://localhost:${PORT} (${applications.length} records loaded)`
      );
    });
  })
  .catch((error) => {
    console.error("Failed to load CSV:", error.message);
    process.exit(1);
  });