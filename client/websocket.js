const socket = io(); // assumes same host

// Simple UUID for ops & user
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random()*16|0, v = c==='x'? r: (r&0x3|0x8);
    return v.toString(16);
  });
}

const ROOM_ID = 'demo-room'; // can be dynamic
const USER_ID = uuid();
const USER_NAME = 'User-' + USER_ID.slice(0,4);

socket.emit('join_room', { roomId: ROOM_ID, userId: USER_ID, userName: USER_NAME });

socket.on('state', ({ ops }) => {
  // send to canvas logic to rebuild
  window.canvasClient && window.canvasClient.onState(ops);
});

socket.on('op', (op) => {
  window.canvasClient && window.canvasClient.applyRemoteOp(op);
});

socket.on('op_update', ({ opId, active }) => {
  window.canvasClient && window.canvasClient.applyOpUpdate(opId, active);
});

socket.on('cursor', (c) => {
  window.canvasClient && window.canvasClient.updateCursor(c);
});

socket.on('op_ack', ({ opId }) => {
  // optional ack handling
});

// expose functions for canvas to send
window.wsSendDraw = (op) => socket.emit('draw', op);
window.wsSendCursor = (cursor) => socket.emit('cursor', cursor);
window.wsUndo = (targetOpId) => socket.emit('undo', { targetOpId, userId: USER_ID });
window.wsRedo = (targetOpId) => socket.emit('redo', { targetOpId });
window.wsClear = () => socket.emit('clear');
window.MY_USER_ID = USER_ID;
window.MY_USER_NAME = USER_NAME;
