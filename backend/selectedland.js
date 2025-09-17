const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Demo land data
const landData = {
  1: { info: "5000000" }, // Land 1 price
  2: { info: "7500000" }, // Land 2 price
  3: { info: "10000000" } // Land 3 price
};

app.get('/api/land/:landId', (req, res) => {
  const { landId } = req.params;
  const data = landData[landId];
  if (data) {
    res.json(data);
  } else {
    res.status(404).json({ error: "Land not found" });
  }
});

app.listen(PORT, () => {
  console.log(`Land backend running on port ${PORT}`);
});