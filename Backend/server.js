const dotenv = require("dotenv");
const app = require("./app");
const mongoose = require("mongoose");

dotenv.config({ path: "./config.env" });

const DB = process.env.MONGO_URI;

mongoose.connect(DB).then(() => {
  console.log("Successfully connected to the database");
}).catch((err) => {
    console.log('There was an error connecting to the database')
})

const port = process.env.PORT

app.listen(port,() => {
  console.log('app is running on port',port)
})