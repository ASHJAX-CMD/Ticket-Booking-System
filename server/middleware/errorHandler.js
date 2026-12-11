// Central error handler: must be registered LAST in app.js.
// Four parameters is what tells Express this is an error handler.
module.exports = (err, req, res, next) => {
  if (err.statusCode) return res.status(err.statusCode).json({ error: err.message });
  if (err.code === 11000) return res.status(409).json({ error: "Duplicate value" });
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};