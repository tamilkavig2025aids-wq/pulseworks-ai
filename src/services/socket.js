import { io } from "socket.io-client";

const BACKEND_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const socket = io(BACKEND_URL, {
  withCredentials: true,
  autoConnect: false,
  transports: ["websocket", "polling"],
});

export default socket;
