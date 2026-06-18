const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")

// Load environment variables
dotenv.config()

// Import routes
const roleRoutes = require("./routes/roleRoutes")
const jobRoutes = require("./routes/jobRoutes")
const cvRoutes = require("./routes/cvRoutes")
const applicationRoutes = require("./routes/applicationRoutes")
const verificationRoutes = require("./routes/verificationRoutes")

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Recruitment Verification API",
    version: "1.0.0",
    endpoints: {
      roles: "/api/roles",
      jobs: "/api/jobs",
      cvs: "/api/cvs",
      applications: "/api/applications",
      verifications: "/api/verifications",
    },
  })
})

// API Routes
app.use("/api/roles", roleRoutes)
app.use("/api/jobs", jobRoutes)
app.use("/api/cvs", cvRoutes)
app.use("/api/applications", applicationRoutes)
app.use("/api/verifications", verificationRoutes)

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT} ✅`)
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`)
})

module.exports = app
