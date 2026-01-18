const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();

/* 🔥 CORS MUST BE FIRST */
app.use(cors({ origin: true }));
app.use(express.json());

const client = new MongoClient("mongodb://localhost:27017");

async function start() {
  await client.connect();

  const db = client.db("passop");
  const collection = db.collection("documents");

  app.get("/", async (req, res) => {
    const data = await collection.find({}).toArray();
    res.json(data);
  });

  app.post("/", async (req, res) => {
    const result = await collection.insertOne(req.body);
    res.json({ ...req.body, _id: result.insertedId });
  });

  app.put("/:id", async (req, res) => {
    await collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    res.json({ ...req.body, _id: req.params.id });
  });

 app.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const result = await collection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete failed" });
  }
});


  app.listen(3000, () =>
    console.log("Backend running on http://localhost:3000")
  );
}

start();
