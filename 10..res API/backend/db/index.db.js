const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.DATABASE_URI}/${process.env.DB_NAME}`
    );
    console.log(
      `DB connected successfully at Host ${connectionInstance.connection.host}`
    );
  } catch (error) {
    console.log("DB connection failure ", error);
    process.exit(1);
  }
};

module.exports = { connectDB };
