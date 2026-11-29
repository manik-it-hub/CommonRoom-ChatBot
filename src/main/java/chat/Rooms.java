package chat;

import java.util.*;
import java.io.IOException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class Rooms extends TextWebSocketHandler {
    private final JdbcTemplate db;
    private final ObjectMapper json;
    private final Map<WebSocketSession,String> clients = new HashMap<>();
    Rooms(JdbcTemplate db, ObjectMapper json) { this.db = db; this.json = json; }

    // Serialize room joins and writes so history always arrives before live updates.
    public synchronized void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String room = session.getUri().getPath().substring("/live/".length());
        if (!room.matches("[a-z0-9-]{1,40}")) { session.close(CloseStatus.BAD_DATA); return; }
        var history = db.queryForList("""
            SELECT * FROM (SELECT id,author,body,created_at FROM messages WHERE room=?
            ORDER BY id DESC LIMIT 100) recent ORDER BY id
            """, room);
        session.sendMessage(packet("history", history));
        clients.put(session, room);
    }
    protected synchronized void handleTextMessage(WebSocketSession session, TextMessage input) throws Exception {
        var data = json.readTree(input.getPayload());
        String author = data.path("author").asText("").strip();
        String body = data.path("body").asText("").strip();
        if (author.isEmpty() || author.length()>40 || body.isEmpty() || body.length()>1000) {
            session.sendMessage(packet("error","Enter a name and a message of up to 1,000 characters."));
            return;
        }
        String room = clients.get(session);
        var saved = db.queryForMap("""
            INSERT INTO messages(room,author,body) VALUES(?,?,?) RETURNING id,author,body,created_at
            """, room,author,body);
        var outgoing = packet("message",saved);
        for (var entry : new HashMap<>(clients).entrySet()) {
            if (room.equals(entry.getValue())) {
                try { entry.getKey().sendMessage(outgoing); }
                catch (IOException | IllegalStateException e) { clients.remove(entry.getKey()); }
            }
        }
    }
    public synchronized void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        clients.remove(session);
    }
    private TextMessage packet(String type, Object data) throws IOException {
        return new TextMessage(json.writeValueAsString(Map.of("type",type,"data",data)));
    }
}
