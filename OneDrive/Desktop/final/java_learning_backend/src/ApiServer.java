import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.concurrent.Executors;

public class ApiServer {
    private static final int PORT = Integer.getInteger("server.port", 8080);
    private static final int MAX_BODY = 20000;

    private final PlayerManager playerManager = new PlayerManager();
    private final GameManager gameManager = new GameManager();
    private final FileManager fileManager = new FileManager("data");
    private final AITutorService aiTutor = new AITutorService();
    /** Guards all player/game state and file writes. */
    private final Object lock = new Object();

    public static void main(String[] args) throws Exception {
        new ApiServer().start();
    }

    private void start() throws Exception {
        fileManager.loadPlayers(playerManager);
        // Game definitions are always rebuilt from the seed so answers can never get out of sync with games.txt.
        seedGames();
        fileManager.saveGames(gameManager);
        fileManager.savePlayers(playerManager); // also upgrades the file to the newest format

        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/login", safe(this::handleLogin));
        server.createContext("/register", safe(this::handleRegister));
        server.createContext("/timeout", safe(this::handleTimeout));
        server.createContext("/refill", safe(this::handleRefill));
        server.createContext("/avatar", safe(this::handleAvatar));
        server.createContext("/games", safe(this::handleGames));
        server.createContext("/submit", safe(this::handleSubmit));
        server.createContext("/leaderboard", safe(this::handleLeaderboard));
        server.createContext("/player", safe(this::handlePlayer));
        // Several threads so one slow request (e.g. the AI tutor) never freezes everyone else.
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();
        System.out.println("Java Learning Backend running at http://localhost:" + PORT);
        System.out.println("Press Ctrl+C to stop.");
    }

    private void seedGames() throws Exception {
        gameManager.addGame(new BugHunterGame("G01", "Off-By-One While Loop", "Loops & Iterations", 1,
                "OVERWORLD QUEST: Fix the while loop condition so sumToN(n) includes n.",
                "while(i<=n);;while(n>=i);;while(i<n+1);;while(n+1>i)", 50));
        gameManager.addGame(new OutputPredictorGame("G02", "Matrix Column Sum", "1D & 2D Arrays", 2,
                "NETHER TRIAL: Trace this 2D array traversal. What integer is printed?", "3", 50));
        gameManager.addGame(new CodeBlocksGame("G03", "Safe Array Swap Method", "Methods & Pass-by-Value", 3,
                "ENDER BOSS PUZZLE: Order the Java statements to swap two array elements safely.",
                "public static void swap(int[] arr, int i, int j) { int temp = arr[i]; arr[i] = arr[j]; arr[j] = temp; }", 75));
        gameManager.addGame(new BugHunterGame("G04", "Superclass Constructor Call", "OOP Inheritance & Polymorphism", 4,
                "OVERWORLD QUEST: Fix DiamondSword() so it invokes super(7) from parent Weapon.", "super(7)", 100));
        gameManager.addGame(new OutputPredictorGame("G05", "Try-Catch-Finally Trace", "Custom Exception Handling", 5,
                "NETHER TRIAL: What is printed when 10 / 0 throws ArithmeticException?", "BC", 120));
        gameManager.addGame(new CodeBlocksGame("G06", "Persist Player Save File", "File I/O (Scanner & PrintWriter)", 6,
                "ENDER DRAGON FINALE: Order the File I/O lines to write and close players.txt.",
                "PrintWriter out = new PrintWriter(\"players.txt\"); out.println(\"ali,250,3\"); out.flush(); out.close();", 150));
    }

    // ---------------------------------------------------------------- handlers

    private void handleLogin(HttpExchange ex) throws IOException {
        if (!prepare(ex, "POST")) return;
        String body = readBody(ex);
        String username = JsonUtil.getString(body, "username").trim();
        String password = JsonUtil.getString(body, "password");
        if (username.isBlank() || password.isBlank()) {
            send(ex, 400, error("Username and password are required.")); return;
        }
        synchronized (lock) {
            if (playerManager.find(username) == null) {
                send(ex, 404, error("Account not found. Switch to Register to create one.")); return;
            }
            Player player = playerManager.login(username, password);
            if (player == null) { send(ex, 401, error("Incorrect password.")); return; }
            fileManager.savePlayers(playerManager);
            send(ex, 200, "{\"success\":true,\"message\":\"Login successful\"," + playerJson(player) + "}");
        }
    }

    private void handleRegister(HttpExchange ex) throws IOException {
        if (!prepare(ex, "POST")) return;
        String body = readBody(ex);
        String username = JsonUtil.getString(body, "username").trim();
        String password = JsonUtil.getString(body, "password");
        if (!PlayerManager.isValidUsername(username)) {
            send(ex, 400, error("Username must be 3-20 characters: letters, digits, _ . @ or -")); return;
        }
        if (password.length() < 4 || password.length() > 64) {
            send(ex, 400, error("Password must be 4-64 characters.")); return;
        }
        synchronized (lock) {
            try {
                Player player = playerManager.register(username, password);
                if (player == null) { send(ex, 409, error("That username is already taken.")); return; }
                fileManager.savePlayers(playerManager);
                send(ex, 200, "{\"success\":true,\"message\":\"Account created\"," + playerJson(player) + "}");
            } catch (StorageFullException e) {
                send(ex, 507, error(e.getMessage()));
            }
        }
    }

    private void handleGames(HttpExchange ex) throws IOException {
        if (!prepare(ex, "GET")) return;
        StringBuilder json = new StringBuilder("{\"success\":true,\"games\":[");
        synchronized (lock) {
            for (int i = 0; i < gameManager.getGameCount(); i++) {
                if (i > 0) json.append(",");
                json.append(gameManager.getGames()[i].toJson());
            }
        }
        json.append("]}");
        send(ex, 200, json.toString());
    }

    private void handleSubmit(HttpExchange ex) throws IOException {
        if (!prepare(ex, "POST")) return;
        String body = readBody(ex);
        String username = JsonUtil.getString(body, "username").trim();
        String gameId = JsonUtil.getString(body, "gameId").trim();
        String answer = JsonUtil.getString(body, "answer");
        if (answer.isEmpty()) answer = JsonUtil.getString(body, "userAnswer");

        boolean correct;
        boolean alreadyCompleted;
        int xp;
        String playerBlock;
        Minigame game;

        synchronized (lock) {
            Player player = playerManager.find(username);
            game = gameManager.find(gameId);
            if (player == null) { send(ex, 404, error("Player not found. Login first.")); return; }
            if (game == null) { send(ex, 404, error("Game not found.")); return; }

            try {
                if (answer == null || answer.trim().isEmpty())
                    throw new EmptyAnswerException("Answer cannot be empty.");
                if (answer.length() > 5000)
                    throw new EmptyAnswerException("Answer is too long.");
                if (game.getStage() > player.getUnlockedStage())
                    throw new StageLockedException("Clear the previous stage first.");
                if (player.getHearts() <= 0)
                    throw new OutOfLivesException("No hearts remaining. Restore lives to continue.");
            } catch (EmptyAnswerException e) {
                send(ex, 400, error(e.getMessage())); return;
            } catch (StageLockedException | OutOfLivesException e) {
                send(ex, 403, error(e.getMessage())); return;
            }

            alreadyCompleted = player.hasCompleted(game.getId());
            correct = game.evaluateAnswer(answer);
            xp = 0;
            if (correct) {
                if (!alreadyCompleted) {          // XP is awarded only once per quest
                    xp = game.calculateXP(true);
                    player.addXp(xp);
                    player.markCompleted(game.getId());
                }
                player.unlockStage(game.getStage() + 1);
                player.recordActivityToday();
            } else if (!alreadyCompleted) {       // replaying a cleared quest costs no hearts
                player.loseHeart();
            }

            AttemptLog log = new AttemptLog(username, gameId, answer, correct, xp, Instant.now().toString());
            fileManager.appendHistory(log.toFileLine());
            fileManager.savePlayers(playerManager);
            playerBlock = playerJson(player);
        }

        // The (possibly slow) AI call happens outside the lock.
        String tutor = correct ? "" : aiTutor.explain(game.getId(), game.getPrompt(), answer);
        String message = correct
                ? (alreadyCompleted ? "Correct! Quest already cleared, so no extra XP." : "Correct answer!")
                : "Not quite. Try again.";
        send(ex, 200, "{\"success\":true,\"correct\":" + correct
                + ",\"alreadyCompleted\":" + alreadyCompleted
                + ",\"xpEarned\":" + xp + ",\"message\":\"" + message
                + "\",\"aiExplanation\":\"" + JsonUtil.escape(tutor) + "\"," + playerBlock + "}");
    }

    private void handleTimeout(HttpExchange ex) throws IOException {
        if (!prepare(ex, "POST")) return;
        String body = readBody(ex);
        synchronized (lock) {
            Player p = playerManager.find(JsonUtil.getString(body, "username").trim());
            if (p == null) { send(ex, 404, error("Player not found.")); return; }
            String gameId = JsonUtil.getString(body, "gameId").trim();
            boolean replay = !gameId.isEmpty() && p.hasCompleted(gameId);
            if (!replay) p.loseHeart();
            fileManager.savePlayers(playerManager);
            send(ex, 200, "{\"success\":true,\"status\":\"ERROR\",\"exceptionType\":\"TimeExpiredException\",\"hearts\":"
                    + p.getHearts() + ",\"message\":\""
                    + (replay ? "Time expired (practice run, no heart lost)." : "Time expired. One heart was used.") + "\"}");
        }
    }

    private void handleRefill(HttpExchange ex) throws IOException {
        if (!prepare(ex, "POST")) return;
        String body = readBody(ex);
        synchronized (lock) {
            Player p = playerManager.find(JsonUtil.getString(body, "username").trim());
            if (p == null) { send(ex, 404, error("Player not found.")); return; }
            p.restoreHearts();
            fileManager.savePlayers(playerManager);
            send(ex, 200, "{\"success\":true,\"status\":\"OK\",\"hearts\":" + p.getHearts()
                    + ",\"message\":\"Healing Potion consumed! Hearts restored.\"}");
        }
    }

    private void handleAvatar(HttpExchange ex) throws IOException {
        if (!prepare(ex, "POST")) return;
        String body = readBody(ex);
        synchronized (lock) {
            Player player = playerManager.find(JsonUtil.getString(body, "username").trim());
            if (player == null) { send(ex, 404, error("Player not found.")); return; }
            String avatar = "{\"skin\":\"" + JsonUtil.escape(JsonUtil.getString(body, "skin"))
                    + "\",\"helmet\":\"" + JsonUtil.escape(JsonUtil.getString(body, "helmet"))
                    + "\",\"item\":\"" + JsonUtil.escape(JsonUtil.getString(body, "item"))
                    + "\",\"pet\":\"" + JsonUtil.escape(JsonUtil.getString(body, "pet")) + "\"}";
            player.setAvatarJson(avatar);
            fileManager.savePlayers(playerManager);
            send(ex, 200, "{\"success\":true,\"status\":\"OK\",\"avatar\":" + player.getAvatarJson() + "}");
        }
    }

    private void handleLeaderboard(HttpExchange ex) throws IOException {
        if (!prepare(ex, "GET")) return;
        StringBuilder json = new StringBuilder("{\"success\":true,\"leaderboard\":[");
        synchronized (lock) {
            Player[] sorted = playerManager.getLeaderboard();
            for (int i = 0; i < sorted.length; i++) {
                if (i > 0) json.append(",");
                json.append("{\"rank\":").append(i + 1)
                        .append(",\"username\":\"").append(JsonUtil.escape(sorted[i].getUsername()))
                        .append("\",\"xp\":").append(sorted[i].getXp())
                        .append(",\"streak\":").append(sorted[i].getStreak())
                        .append(",\"avatar\":").append(sorted[i].getAvatarJson()).append("}");
            }
        }
        json.append("]}");
        send(ex, 200, json.toString());
    }

    private void handlePlayer(HttpExchange ex) throws IOException {
        if (!prepare(ex, "GET")) return;
        String query = ex.getRequestURI().getRawQuery();
        String username = "";
        if (query != null) {
            for (String part : query.split("&")) {
                if (part.startsWith("username="))
                    username = URLDecoder.decode(part.substring("username=".length()), StandardCharsets.UTF_8);
            }
        }
        synchronized (lock) {
            Player player = playerManager.find(username);
            if (player == null) { send(ex, 404, error("Player not found.")); return; }
            send(ex, 200, "{\"success\":true," + playerJson(player) + "}");
        }
    }

    // ----------------------------------------------------------------- helpers

    /** Wraps a handler so unexpected errors become a JSON 500 instead of a dropped connection. */
    private HttpHandler safe(HttpHandler inner) {
        return ex -> {
            try {
                inner.handle(ex);
            } catch (Throwable t) {
                t.printStackTrace();
                try { send(ex, 500, error("Internal server error.")); } catch (Throwable ignored) { }
            }
        };
    }

    /** Sets CORS headers, answers preflight, and enforces the HTTP method. Returns true to continue. */
    private boolean prepare(HttpExchange ex, String requiredMethod) throws IOException {
        Headers headers = ex.getResponseHeaders();
        headers.set("Access-Control-Allow-Origin", "*");
        headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        headers.set("Access-Control-Allow-Headers", "Content-Type");
        headers.set("Content-Type", "application/json; charset=utf-8");
        String method = ex.getRequestMethod();
        if (method.equalsIgnoreCase("OPTIONS")) {
            ex.sendResponseHeaders(204, -1);
            ex.close();
            return false;
        }
        if (!method.equalsIgnoreCase(requiredMethod)) {
            send(ex, 405, error("Use " + requiredMethod + " for this endpoint."));
            return false;
        }
        return true;
    }

    private String readBody(HttpExchange ex) throws IOException {
        byte[] bytes = ex.getRequestBody().readNBytes(MAX_BODY);
        return new String(bytes, StandardCharsets.UTF_8);
    }

    private void send(HttpExchange ex, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.sendResponseHeaders(status, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.close();
    }

    private String error(String message) {
        return "{\"success\":false,\"status\":\"ERROR\",\"error\":\"" + JsonUtil.escape(message) + "\"}";
    }

    private String playerJson(Player p) {
        StringBuilder done = new StringBuilder("[");
        boolean first = true;
        for (String id : p.getCompleted()) {
            if (!first) done.append(",");
            done.append("\"").append(JsonUtil.escape(id)).append("\"");
            first = false;
        }
        done.append("]");
        return "\"player\":{\"username\":\"" + JsonUtil.escape(p.getUsername())
                + "\",\"xp\":" + p.getXp() + ",\"hearts\":" + p.getHearts()
                + ",\"unlockedStage\":" + p.getUnlockedStage()
                + ",\"streak\":" + p.getStreak()
                + ",\"completed\":" + done
                + ",\"avatar\":" + p.getAvatarJson() + "}";
    }
}
