const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const migrantRoutes = require("./routes/migrantRoutes");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use("/api/migrants", migrantRoutes);

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
