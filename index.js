const { error } = require("console");
const express = require("express");
const book = require("./bookOrder");
const cancel = require("./cancelOrder");
const track = require("./trackOrder");
const { json } = require("body-parser");
const mongoose = require("mongoose");

const app = express();

app.use(express.json());

mongoose
  .connect("mongodb://localhost:27017/blueexDB")
  .then(() => console.log(`mongodb connected`))
  .catch((err) => console.error(err));

let lastReceived = null;

app.get("/", (req, res) => {
  res.json({ message: "node api is runnig" });
});

app.post("/data", async (req, res) => {
  const payload = req.body;

  if (!payload) {
    return res.status(400).json({ error: "Empty JSON body" });
  }
  lastReceived = {
    payload,
    receivedAt: new Date().toISOString(),
  };

  try {
    const result = await book.createOrder(payload[0]);
    // console.log(result);
    
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: "Failed to create order" });
  }
});

app.post("/cancel", async (req, res) => {
  const payload = req.body;

  if (!payload) {
    return res.status(400).json({ message: "payload is not found" });
  }

  try {
    const result = await cancel.cancelOrder(payload[0]);
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/track", async (req, res) => {
  try {
    const {consignment_no}= req.body;
    // console.log("cn: ",consignment_no);
    const result = await track.trackOrder(consignment_no);
    res.json({ result });
  } catch (err) {
    console.error("Track error:", err);
    res.status(500).json({ ok: false, error: "Failed to track order" });
  }
});

app.get("/data", (req, res) => {
  if (!lastReceived) {
    return res.status(404).json({ error: "no data received yet" });
  }
  res.json({ lastReceived });
});
app.listen(3000, () => {
  console.log(`server is up`);
});
