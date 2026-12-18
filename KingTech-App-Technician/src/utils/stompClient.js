import { Client } from "@stomp/stompjs";
import { getToken } from "./api";

const WS_URL = "ws://10.0.2.2:8082/ws";

let stompClient = null;
let currentToken = null;

const globalListeners = new Set();

// NHẬN VÀ PHÂN PHỐI THÔNG BÁO
const notifyListeners = (message, destination) => {
  try {
    const data = JSON.parse(message.body);

    globalListeners.forEach((callback) => {
      try {
        Promise.resolve(callback(data)).catch((error) => {
          console.log("WS ASYNC LISTENER ERROR:", error);
        });
      } catch (error) {
        console.log("WS LISTENER ERROR:", error);
      }
    });
  } catch (error) {
    console.log("WS PARSE ERROR:", error);
  }
};

// KẾT NỐI WEBSOCKET
export async function connectWebSocket(token) {
  try {
    const savedToken = token || (await getToken());

    if (!savedToken) {
      console.log("WS: KHÔNG TÌM THẤY TOKEN");
      return null;
    }

    const cleanToken = String(savedToken)
      .replace(/^Bearer\s+/i, "")
      .trim();

    // Đã kết nối hoặc đang kết nối đúng tài khoản
    if (stompClient?.active && currentToken === cleanToken) {
      console.log("WS: CLIENT ĐANG HOẠT ĐỘNG");

      return stompClient;
    }

    // Ngắt kết nối tài khoản cũ
    if (stompClient) {
      const oldClient = stompClient;

      stompClient = null;
      currentToken = null;

      oldClient.reconnectDelay = 0;

      await oldClient.deactivate();
    }

    currentToken = cleanToken;

    const client = new Client({
      webSocketFactory: () => new WebSocket(WS_URL),

      connectHeaders: {
        Authorization: `Bearer ${cleanToken}`,
      },

      reconnectDelay: 5000,

      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      connectionTimeout: 10000,

      onConnect: () => {
        if (stompClient !== client) return;

        console.log("STOMP CONNECTED SUCCESS");

        // Kênh thông báo chung
        client.subscribe("/topic/notify", (message) => {
          if (stompClient !== client) return;

          notifyListeners(message, "/topic/notify");
        });

        console.log("SUBSCRIBED: /topic/notify");

        // Kênh thông báo riêng
        client.subscribe("/user/queue/notify", (message) => {
          if (stompClient !== client) return;

          notifyListeners(message, "/user/queue/notify");
        });

        console.log("SUBSCRIBED: /user/queue/notify");
      },

      onDisconnect: () => {
        console.log("STOMP DISCONNECTED");
      },

      onStompError: (frame) => {
        console.log("STOMP ERROR:", frame.headers?.message, frame.body);
      },

      onWebSocketError: (error) => {
        console.log("WEBSOCKET ERROR:", error);
      },

      onWebSocketClose: (event) => {
        console.log("WEBSOCKET CLOSED:", event?.code, event?.reason);
      },
    });

    // Cấu hình dành cho React Native
    client.forceBinaryWSFrames = true;

    stompClient = client;

    client.activate();

    console.log("WS: ĐANG KẾT NỐI...");

    return client;
  } catch (error) {
    console.log("WS CONNECT ERROR:", error);

    return null;
  }
}

// ĐĂNG KÝ LISTENER
export function addWebSocketListener(callback) {
  if (typeof callback !== "function") {
    return () => {};
  }

  globalListeners.add(callback);

  console.log("WS ADD LISTENER:", globalListeners.size);

  // Hủy listener khi component unmount
  return () => {
    globalListeners.delete(callback);

    console.log("WS REMOVE LISTENER:", globalListeners.size);
  };
}

// KIỂM TRA TRẠNG THÁI KẾT NỐI
export function isWebSocketConnected() {
  return stompClient?.connected === true;
}

// NGẮT KẾT NỐI
export async function disconnectWebSocket() {
  const client = stompClient;

  stompClient = null;
  currentToken = null;

  // QUAN TRỌNG:
  // Không xóa globalListeners tại đây.
  // NotificationProvider có thể vẫn đang được mount.

  if (!client) return;

  try {
    client.reconnectDelay = 0;

    await client.deactivate();

    console.log("WS DISCONNECTED SUCCESS");
  } catch (error) {
    console.log("WS DISCONNECT ERROR:", error);
  }
}
