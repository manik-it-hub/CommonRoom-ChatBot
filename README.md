# Commonroom
A local portfolio project with a React interface, Spring Boot WebSocket server and PostgreSQL message history.

## First run in VS Code on Windows
1. Install VS Code and Docker Desktop for Windows. Start Docker Desktop. If its installer asks to enable WSL 2 or restart Windows, complete that step and reopen Docker Desktop. Wait for the engine to start.
2. Extract the ZIP. In VS Code choose File → Open Folder and select the folder containing compose.yaml.
3. Choose Terminal → New Terminal. Type `docker compose up --build` and press Enter. Keep this terminal open. The first build downloads Java, Node, Maven and PostgreSQL images and dependencies.
4. When the terminal says “Started Chat”, open http://localhost:8080 in your browser.
5. Join study-room as Mani. Open a second tab at the same address, join study-room as Arun, and exchange messages. Try a different room to check isolation. Refresh, then rejoin study-room to see the latest 100 saved messages.
6. Press Ctrl+C in the terminal to stop. Use `docker compose up` to restart. Your database stays in a Docker volume.

## Make your first change
Open ui/main.jsx, change “Join a room” to “Join your chat room”, save, then restart with `docker compose up --build`. Refresh the browser. Use the same rebuild command after changing Java files.

## Follow one message
- ui/main.jsx sends the sender name and message through the open WebSocket.
- src/main/java/chat/Chat.java maps the socket URL to Rooms.
- Rooms.java validates the message and inserts it in PostgreSQL. After the insert succeeds, it sends the saved row to clients in the same room.
- React receives that row and adds it to the conversation. When someone joins later, the server reads recent messages in order before starting live delivery.

## Troubleshooting
- “docker is not recognized”: install Docker Desktop, close VS Code and reopen it.
- Engine connection error: start Docker Desktop and wait until it finishes starting.
- Port already in use: change the first 8080 in compose.yaml to 8081, run the startup command again and open http://localhost:8081.
- Download failure: the first build needs internet access. Retry the startup command after connectivity returns.

## Scope
This single-server demo uses display names without accounts. Anyone with access to the app can join a known room. The default setup listens on your computer only. Spring serves the compiled React interface so both use the same origin.
