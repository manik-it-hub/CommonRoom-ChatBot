package chat;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@SpringBootApplication
public class Chat {
    public static void main(String[] args) { SpringApplication.run(Chat.class, args); }
}

@Configuration
@EnableWebSocket
class SocketConfig implements WebSocketConfigurer {
    private final Rooms rooms;
    SocketConfig(Rooms rooms) { this.rooms = rooms; }
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(rooms, "/live/*");
    }
}
