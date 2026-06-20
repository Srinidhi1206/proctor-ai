const socketIo = require('socket.io');

let io;

const init = (server) => {
  io = socketIo(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join a room based on assessmentId to isolate events
    socket.on('join_assessment', (assessmentId) => {
      socket.join(assessmentId);
      console.log(`Socket ${socket.id} joined assessment: ${assessmentId}`);
    });

    // Handle proctoring events from candidate
    socket.on('proctor_event', (data) => {
      const { assessmentId, event } = data;
      // Broadcast to everyone in the assessment room (recruiters)
      socket.to(assessmentId).emit('live_proctor_update', event);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

const getIo = () => {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
};

module.exports = { init, getIo };
