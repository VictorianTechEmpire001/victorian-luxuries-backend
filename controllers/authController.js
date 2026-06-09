const { auth, db } = require("../config/firebase");

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name,
    });
    await db.collection("users").doc(userRecord.uid).set({
      uid: userRecord.uid,
      name,
      email,
      createdAt: new Date().toISOString(),
    });
    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: { uid: userRecord.uid, name, email },
    });
  } catch (error) {
    if (error.code === "auth/email-already-exists") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

const login = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "ID token is required",
      });
    }
    const decodedToken = await auth.verifyIdToken(idToken);
    const uid = decodedToken.uid;
    const userDoc = await db.collection("users").doc(uid).get();
    if (!userDoc.exists) {
      const userRecord = await auth.getUser(uid);
      const newProfile = {
        uid,
        name: userRecord.displayName || "Victorian Customer",
        email: userRecord.email,
        createdAt: new Date().toISOString(),
      };
      await db.collection("users").doc(uid).set(newProfile);
      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: newProfile,
      });
    }
    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: { uid, ...userDoc.data() },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const snapshot = await db
      .collection("users")
      .orderBy("createdAt", "desc")
      .get();
    const users = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

module.exports = { register, login, getAllUsers };