const express = require("express");
const app = express();

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
