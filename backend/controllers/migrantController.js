const { db, bucket } = require("../firebaseAdmin");

// 1️⃣ Signup Migrant
const signupMigrant = async (req, res) => {
  try {
    const { phone, name, age, address } = req.body;
    if (!phone) return res.status(400).json({ error: "Phone number required" });

    await db.collection("migrants").doc(phone).set({ name, age, address, records: [] });
    res.json({ message: "Migrant registered successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2️⃣ Get Migrant Details
const getMigrantDetails = async (req, res) => {
  try {
    const { phone } = req.params;
    const doc = await db.collection("migrants").doc(phone).get();

    if (!doc.exists) return res.status(404).json({ error: "Migrant not found" });
    res.json(doc.data());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3️⃣ Upload Record + Image
const uploadMigrantRecord = async (req, res) => {
  try {
    const { phone } = req.params;
    const { description } = req.body;
    const file = req.file;

    let imageUrl = null;
    if (file) {
      const fileName = `records/${phone}_${Date.now()}.jpg`;
      const fileUpload = bucket.file(fileName);

      await fileUpload.save(file.buffer, { contentType: file.mimetype });
      await fileUpload.makePublic();
      imageUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    }

    const migrantRef = db.collection("migrants").doc(phone);
    await migrantRef.update({
      records: admin.firestore.FieldValue.arrayUnion({ description, imageUrl, date: new Date().toISOString() })
    });

    res.json({ message: "Record uploaded successfully", imageUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { signupMigrant, getMigrantDetails, uploadMigrantRecord };
