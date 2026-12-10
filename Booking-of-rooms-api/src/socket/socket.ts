import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: Server;

export function initializeSocket(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  io.on('connection', (socket) => {
    console.log('En användare har anslutit', socket.id);

    socket.on('disconnect', () => {
      console.log('En användare har kopplats bort', socket.id);
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error('Socket.io har inte initialiserats.');
  }
  return io;
}
