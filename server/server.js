require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app); // Create HTTP server
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000", // Allow frontend to connect
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB (optional for chat, useful for saving messages/users)
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('New client connected');

  // Handle room joining
  socket.on('join', (room) => {
    socket.join(room); // Add socket to a specific room
    console.log(`User joined room: ${room}`);
  });

  // Handle message event from client
  socket.on('message', (data) => {
    // Broadcast message to everyone in the same room (except sender)
    io.to(data.room).emit('message', {
      user: data.user,
      text: data.text,
      timestamp: new Date() // Add timestamp server-side
    });
  });

  // Handle client disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
