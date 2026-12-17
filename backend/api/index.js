const app = require("../src/server");
const connectDB = require("../src/config/db");

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error("API error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
