const { db } = require("../config/firebase");

const subscribe = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }
    const cleanEmail = email.trim().toLowerCase();
    const existing = await db
      .collection("subscribers")
      .where("email", "==", cleanEmail)
      .get();
    if (!existing.empty) {
      return res.status(409).json({
        success: false,
        message: "This email is already subscribed!",
      });
    }
    const docRef = await db.collection("subscribers").add({
      email: cleanEmail,
      subscribedAt: new Date().toISOString(),
    });
    return res.status(201).json({
      success: true,
      message: "Thank you for subscribing to Victorian Luxuries! 👑",
      subscriberId: docRef.id,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Subscription failed. Please try again.",
    });
  }
};

const getAllSubscribers = async (req, res) => {
  try {
    const snapshot = await db
      .collection("subscribers")
      .orderBy("subscribedAt", "desc")
      .get();
    const subscribers = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return res.status(200).json({
      success: true,
      count: subscribers.length,
      subscribers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscribers",
    });
  }
};

const deleteSubscriber = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection("subscribers").doc(id).delete();
    return res.status(200).json({
      success: true,
      message: "Subscriber removed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove subscriber",
    });
  }
};

module.exports = { subscribe, getAllSubscribers, deleteSubscriber };