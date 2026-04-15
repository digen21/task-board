import { Server, Socket } from "socket.io";
import { logger, ServerError } from "@utils";
import httpStatus from "http-status";

export const initSocket = (io: Server): void => {
  io.on("connection", (socket: Socket) => {
    logger.info(`Client connected: ${socket.id}`);

    socket.on("disconnect", () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });
};

// Export io instance for use in controllers
let ioInstance: Server | null = null;

export const setIO = (io: Server): void => {
  ioInstance = io;
};

export const getIO = (): Server => {
  if (!ioInstance) throw new ServerError("Socket.io not initialized", httpStatus.INTERNAL_SERVER_ERROR);
  return ioInstance;
};
