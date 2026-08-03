const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:3000/api");

export async function validateUsernameApi(username) {
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to validate username");
    }
    return data;
  } catch (error) {
    throw new Error(error.message || "Network error. Please try again.");
  }
}

export async function fetchConversationsApi(userId, searchQuery = "", options = {}) {
  try {
    let url = `${API_BASE_URL}/chat/history?userId=${userId}`;
    if (searchQuery && searchQuery.trim()) {
      url += `&search=${encodeURIComponent(searchQuery.trim())}`;
    }

    const response = await fetch(url, {
      signal: options.signal,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch conversations");
    }
    return data.history || [];
  } catch (error) {
    if (error.name === "AbortError") {
      // Re-throw AbortError so caller knows the request was intentionally cancelled
      throw error;
    }
    throw new Error(error.message || "Failed to load conversations");
  }
}

export async function fetchMessagesApi(conversationId) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/history/${conversationId}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch messages");
    }
    return data.messages || [];
  } catch (error) {
    throw new Error(error.message || "Failed to load messages");
  }
}

export async function sendChatMessageApi(userId, conversationId, message) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        conversationId: conversationId || null,
        message,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to send message");
    }
    return data;
  } catch (error) {
    throw new Error(error.message || "Network error while sending message");
  }
}

export async function deleteConversationApi(conversationId) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/${conversationId}`, {
      method: "DELETE",
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to delete conversation");
    }
    return data;
  } catch (error) {
    throw new Error(error.message || "Network error while deleting conversation");
  }
}
