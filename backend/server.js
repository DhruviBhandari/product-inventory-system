const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const pool = require('./config/db');

dotenv.config();

const app = express();
const route_manager = require("./modules/v1/routeManager");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('', route_manager);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});