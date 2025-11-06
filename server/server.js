// Simple express + socket.io server
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve client static
app.use('/', express.static(path.join(__dirname, '..', 'client')));

// In-memory rooms state
// rooms[roomId] = { ops: [{opId,userId,path,color,width,tool,timestamp,active}], cursors: {userId:{x,y}} }
const rooms = {};

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('join_room', ({ roomId, userId, userName }) => {
    socket.join(roomId);
    socket.data = { roomId, userId, userName };
    console.log(`${userName} joined ${roomId}`);

    if (!rooms[roomId]) rooms[roomId] = { ops: [], cursors: {} };

    // send full state
    socket.emit('state', { ops: rooms[roomId].ops });

    // notify others (optional)
    socket.to(roomId).emit('user_joined', { userId, userName });
  });

  socket.on('draw', (op) => {
    const { roomId } = socket.data;
    if (!roomId) return;
    // sanitize op (ensure fields exist)
    op.active = true;
    rooms[roomId].ops.push(op);
    // broadcast to others
    socket.to(roomId).emit('op', op);
    // optionally ack to sender
    socket.emit('op_ack', { opId: op.opId });
  });

  socket.on('undo', ({ targetOpId, userId }) => {
    const { roomId } = socket.data;
    if (!roomId) return;
    const room = rooms[roomId];
    if (!room) return;

    // find op
    const op = room.ops.find(o => o.opId === targetOpId);
    if (!op) return;

    // set inactive
    op.active = false;

    // Broadcast op update
    io.to(roomId).emit('op_update', { opId: targetOpId, active: false });
  });

  socket.on('redo', ({ targetOpId }) => {
    const { roomId } = socket.data;
    if (!roomId) return;
    const room = rooms[roomId];
    const op = room.ops.find(o => o.opId === targetOpId);
    if (!op) return;
    op.active = true;
    io.to(roomId).emit('op_update', { opId: targetOpId, active: true });
  });

  socket.on('cursor', (c) => {
    const { roomId, userId } = socket.data;
    if (!roomId) return;
    rooms[roomId].cursors[userId] = c;
    socket.to(roomId).emit('cursor', { userId, x: c.x, y: c.y });
  });

  socket.on('clear', () => {
    const { roomId } = socket.data;
    if (!roomId) return;
    rooms[roomId].ops = [];
    io.to(roomId).emit('state', { ops: [] });
  });

  socket.on('disconnect', () => {
    console.log('socket disconnected', socket.id);
    // optionally notify room
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on :${PORT}`));
