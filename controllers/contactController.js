const { db } = require("../config/firebase");

const sendMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required",
      });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }
    const contact = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject ? subject.trim() : "General Inquiry",
      message: message.trim(),
      read: false,
      createdAt: new Date().toISOString(),
    };
    const docRef = await db.collection("contacts").add(contact);
    return res.status(201).json({
      success: true,
      message: "Your message has been received. We will respond within 24 hours. 👑",
      messageId: docRef.id,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again.",
    });
  }
};

const getAllMessages = async (req, res) => {
  try {
    const snapshot = await db
      .collection("contacts")
      .orderBy("createdAt", "desc")
      .get();
    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    const unreadCount = messages.filter((msg) => !msg.read).length;
    return res.status(200).json({
      success: true,
      count: messages.length,
      unreadCount,
      messages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection("contacts").doc(id).update({
      read: true,
      readAt: new Date().toISOString(),
    });
    return res.status(200).json({
      success: true,
      message: "Message marked as read",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update message",
    });
  }
};

const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection("contacts").doc(id).delete();
    return res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete message",
    });
  }
};

module.exports = { sendMessage, getAllMessages, markAsRead, deleteMessage };