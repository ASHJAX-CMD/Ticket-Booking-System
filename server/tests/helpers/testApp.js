// Small app with only the auth routes, so these tests don't depend on
// event/booking controllers that don't exist yet.
// TODO: once all controllers exist, switch tests to require("../../app") instead.
const express = require("express");
const errorHandler = require("../../middleware/errorHandler");

const app = express();
app.use(express.json());
app.use("/api/auth", require("../../routes/auth"));
app.use(errorHandler);

module.exports = app;