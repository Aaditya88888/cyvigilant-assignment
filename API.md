## 1. Create or Get User

- Method: POST
- Endpoint: `/api/user`

Creates a new user if they don't exist. If the user already exists, returns the user's details and conversation history.

## 2. Send Message

- Method: POST
- Endpoint: `/api/chat`

Sends a user's message to the AI and returns the generated response. Creates a new conversation if one doesn't already exist.

## 3. Get Chat History

- Method: GET
- Endpoint: `/api/chat/history`

Returns the user's chat history. Supports searching conversations by title.

## 4. Get Conversation Messages

- Method: GET
- Endpoint: `/api/chat/history/:conversationId`

Returns all messages for the specified conversation.

## 5. Delete Conversation

- Method: DELETE
- Endpoint: `/api/chat/:conversationId`

Deletes the specified conversation along with all associated messages.
