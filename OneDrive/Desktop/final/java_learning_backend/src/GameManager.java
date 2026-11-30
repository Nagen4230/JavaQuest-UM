public class GameManager {
    private Minigame[] games = new Minigame[100];
    private int gameCount = 0;

    public Minigame[] getGames() { return games; }
    public int getGameCount() { return gameCount; }

    public void addGame(Minigame game) throws StorageFullException {
        if (gameCount >= games.length) throw new StorageFullException("Game storage is full.");
        games[gameCount++] = game;
    }

    public Minigame find(String id) {
        for (int i = 0; i < gameCount; i++) {
            if (games[i].getId().equalsIgnoreCase(id)) return games[i];
        }
        return null;
    }
}
