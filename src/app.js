const express = require("express")
const cors = require("cors")
const morgan = require("morgan")
require("dotenv").config()

const db = require("./config/db")

const app = express()

app.use(cors())
app.use(express.json())
app.use(morgan("dev"))


const userRoutes = require('./routes/user.routes')
const projectRoutes = require('./routes/project.routes')

app.use('/api/users', userRoutes)
app.use('/api/projects', projectRoutes)


app.get("/", (req, res) => {
  res.send("Graduation Projects Platform API")
})


if (db && db.getConnection) {
  db.getConnection((err) => {
    if (err) {
      console.log("DB Error:", err.message)
    } else {
      console.log("Database Connected")
    }
  })
}


app.use((req, res, next) => {
  res.status(404).json({
    status: "fail",
    message: "Route not found"
  })
})


app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    status: err.statusText || "error",
    message: err.message
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})