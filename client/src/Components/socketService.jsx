// src/socket.js
import { io } from "socket.io-client";

const SOCKET_URL = "http://127.0.0.1:5000"; // Replace with your server's URL if deployed
export const socket = io(SOCKET_URL, {
  transports: ["websocket"], // Use WebSocket transport for efficiency
  reconnection: true,        // Automatically reconnect on disconnect
  cors: {
    origin: "*",
  },
});
