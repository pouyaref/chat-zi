// سرور Socket.io جداگانه برای WebRTC signaling
const { createServer } = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// ذخیره‌سازی socketId به userId
const socketToUser = new Map();
const waitingUsers = new Map(); // userId -> socketId
const activePairs = new Map(); // userId -> partnerUserId

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication error"));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.userId = decoded.userId;
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.userId);
  socketToUser.set(socket.id, socket.userId);

  socket.on("search-partner", async ({ offer }) => {
    const userId = socket.userId;
    
    // پیدا کردن شریک
    let partnerId = null;
    let partnerSocketId = null;

    for (const [waitingUserId, waitingSocketId] of waitingUsers.entries()) {
      if (waitingUserId !== userId) {
        partnerId = waitingUserId;
        partnerSocketId = waitingSocketId;
        break;
      }
    }

    if (partnerId && partnerSocketId) {
      // شریک پیدا شد
      waitingUsers.delete(partnerId);
      activePairs.set(userId, partnerId);
      activePairs.set(partnerId, userId);

      // کاربر فعلی offer دارد، پس شریک باید answer بدهد
      // ارسال offer به شریک
      io.to(partnerSocketId).emit("offer", offer);

      // به کاربر فعلی بگویم شریک پیدا شد (او منتظر answer می‌ماند)
      socket.emit("partner-found", {
        partnerId,
      });
    } else {
      // اضافه کردن به لیست انتظار
      waitingUsers.set(userId, socket.id);
      socket.emit("waiting");
    }
  });

  socket.on("answer", (answer) => {
    const partnerId = activePairs.get(socket.userId);
    if (partnerId) {
      const partnerSocketId = Array.from(socketToUser.entries()).find(
        ([_, uid]) => uid === partnerId
      )?.[0];
      
      if (partnerSocketId) {
        io.to(partnerSocketId).emit("answer", answer);
      }
    }
  });

  socket.on("ice-candidate", (candidate) => {
    const partnerId = activePairs.get(socket.userId);
    if (partnerId) {
      const partnerSocketId = Array.from(socketToUser.entries()).find(
        ([_, uid]) => uid === partnerId
      )?.[0];
      
      if (partnerSocketId) {
        io.to(partnerSocketId).emit("ice-candidate", candidate);
      }
    }
  });

  socket.on("stop-call", () => {
    const partnerId = activePairs.get(socket.userId);
    if (partnerId) {
      const partnerSocketId = Array.from(socketToUser.entries()).find(
        ([_, uid]) => uid === partnerId
      )?.[0];
      
      if (partnerSocketId) {
        io.to(partnerSocketId).emit("partner-left");
      }
      
      activePairs.delete(socket.userId);
      activePairs.delete(partnerId);
    }
    waitingUsers.delete(socket.userId);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
    const userId = socket.userId;
    const partnerId = activePairs.get(userId);
    
    if (partnerId) {
      const partnerSocketId = Array.from(socketToUser.entries()).find(
        ([_, uid]) => uid === partnerId
      )?.[0];
      
      if (partnerSocketId) {
        io.to(partnerSocketId).emit("partner-left");
      }
      
      activePairs.delete(userId);
      activePairs.delete(partnerId);
    }
    
    waitingUsers.delete(userId);
    socketToUser.delete(socket.id);
  });
});

const PORT = process.env.SOCKET_PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});

