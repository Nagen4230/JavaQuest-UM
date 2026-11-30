import java.util.regex.Pattern;

public class PlayerManager {
    private static final Pattern USERNAME = Pattern.compile("^[A-Za-z0-9_.@-]{3,20}$");

    private Player[] players = new Player[200];
    private int playerCount = 0;

    public Player[] getPlayers() { return players; }
    public int getPlayerCount() { return playerCount; }

    public static boolean isValidUsername(String username) {
        return username != null && USERNAME.matcher(username).matches();
    }

    public Player find(String username) {
        if (username == null) return null;
        for (int i = 0; i < playerCount; i++) {
            if (players[i].getUsername().equalsIgnoreCase(username)) return players[i];
        }
        return null;
    }

    /** Returns the player when the password is right, otherwise null. Upgrades legacy plain-text passwords. */
    public Player login(String username, String password) {
        Player p = find(username);
        if (p == null || !PasswordUtil.matches(p.getPassword(), password)) return null;
        if (!PasswordUtil.isHashed(p.getPassword())) p.setPassword(PasswordUtil.hash(password));
        return p;
    }

    /** Returns the new player, or null if the username is already taken. */
    public Player register(String username, String password) throws StorageFullException {
        if (find(username) != null) return null;
        if (playerCount >= players.length) throw new StorageFullException("Player storage is full.");
        Player player = new Player(username, PasswordUtil.hash(password), 0, 3, 1);
        players[playerCount++] = player;
        return player;
    }

    public void addLoadedPlayer(Player player) throws StorageFullException {
        if (playerCount >= players.length) throw new StorageFullException("Player storage is full.");
        players[playerCount++] = player;
    }

    public Player[] getLeaderboard() {
        Player[] sorted = new Player[playerCount];
        for (int i = 0; i < playerCount; i++) sorted[i] = players[i];

        // Manual bubble sort: highest XP first.
        for (int i = 0; i < playerCount - 1; i++) {
            for (int j = 0; j < playerCount - i - 1; j++) {
                if (sorted[j].getXp() < sorted[j + 1].getXp()) {
                    Player temp = sorted[j];
                    sorted[j] = sorted[j + 1];
                    sorted[j + 1] = temp;
                }
            }
        }
        return sorted;
    }
}
