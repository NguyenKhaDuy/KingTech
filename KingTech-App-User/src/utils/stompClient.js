import { Client } from "@stomp/stompjs";
import { getToken } from "./api";

const WS_URL = "ws://10.0.2.2:8082/ws";

let stompClient = null;
let globalListeners = new Set();

export async function connectWebSocket(token = null) {
  try {
    // Tự động lấy token từ AsyncStorage
    const authToken = token || (await getToken());

    if (!authToken) {
      return null;
    }

    // Nếu đã kết nối thì không tạo kết nối mới
    if (stompClient?.active) {
      return stompClient;
    }

    const client = new Client({
      webSocketFactory: () => new WebSocket(WS_URL),

      connectHeaders: {
        Authorization: `Bearer ${authToken}`,
      },

      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {

        // Subscribe thông báo chung
        client.subscribe("/topic/notify", (message) => {
          handleMessage(message, "TOPIC");
        });

        // Subscribe thông báo riêng của user
        client.subscribe("/user/queue/notify", (message) => {
          handleMessage(message, "USER");
        });
      },

      onStompError: (error) => {
        console.log("STOMP ERROR:", error);
      },

      onWebSocketError: (error) => {
        console.log("WEBSOCKET ERROR:", error);
      },

      onWebSocketClose: () => {
        console.log("WEBSOCKET CLOSED");
      },
    });

    // Cấu hình React Native
    client.forceBinaryWSFrames = true;

    stompClient = client;
    client.activate();

    return client;
  } catch (error) {
    return null;
  }
}

function handleMessage(message, source) {
  try {
    const data = JSON.parse(message.body);

    globalListeners.forEach((callback) => {
      try {
        callback(data);
      } catch (error) {
        console.log("WS LISTENER ERROR:", error);
      }
    });
  } catch (error) {
    console.log("WS PARSE ERROR:", error);
  }
}

export function addWebSocketListener(callback) {
  if (typeof callback !== "function") {
    return () => {};
  }

  globalListeners.add(callback);

  // Trả về hàm hủy listener
  return () => {
    globalListeners.delete(callback);
  };
}

export async function disconnectWebSocket() {
  const client = stompClient;

  // Xóa tham chiếu và listeners
  stompClient = null;
  globalListeners.clear();

  if (!client) return;

  try {
    // Ngừng tự động reconnect
    client.reconnectDelay = 0;

    await client.deactivate();
  } catch (error) {
    console.log("WS DISCONNECT ERROR:", error);
  }
}


export function isWebSocketConnected() {
  return stompClient?.connected === true;
}
