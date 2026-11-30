import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

public class Player {
    private final String username;
    private String password;          // stored form (hashed, or legacy plain text)
    private int xp;
    private int hearts;
    private int unlockedStage;
    private String avatarJson = "{\"skin\":\"ADVENTURER\",\"helmet\":\"IRON\",\"item\":\"PICKAXE\",\"pet\":\"WOLF\"}";
    private final Set<String> completed = new LinkedHashSet<>();
    private int streak = 0;
    private String lastPlayDate = "";

    public Player(String username, String password, int xp, int hearts, int unlockedStage) {
        this.username = username;
        this.password = password;
        this.xp = xp;
        this.hearts = hearts;
        this.unlockedStage = unlockedStage;
    }

    public String getUsername() { return username; }
    public String getPassword() { return password; }
    public void setPassword(String stored) { this.password = stored; }
    public int getXp() { return xp; }
    public int getHearts() { return hearts; }
    public int getUnlockedStage() { return unlockedStage; }
    public String getAvatarJson() { return avatarJson; }
    public int getStreak() { return streak; }
    public String getLastPlayDate() { return lastPlayDate; }
    public void setAvatarJson(String avatarJson) {
        if (avatarJson != null && avatarJson.startsWith("{") && avatarJson.endsWith("}")) this.avatarJson = avatarJson;
    }

    public boolean hasCompleted(String gameId) { return completed.contains(gameId.toUpperCase()); }
    public void markCompleted(String gameId) { completed.add(gameId.toUpperCase()); }
    public Set<String> getCompleted() { return completed; }

    public void addXp(int amount) { if (amount > 0) xp += amount; }
    public void loseHeart() { if (hearts > 0) hearts--; }
    public void restoreHearts() { hearts = 3; }
    public void unlockStage(int stage) {
        if (stage > unlockedStage) unlockedStage = stage;
    }

    /** Call when the player answers correctly: keeps a daily streak. */
    public void recordActivityToday() {
        String today = LocalDate.now().toString();
        if (today.equals(lastPlayDate)) return;
        String yesterday = LocalDate.now().minusDays(1).toString();
        streak = yesterday.equals(lastPlayDate) ? streak + 1 : 1;
        lastPlayDate = today;
    }

    public void restoreProgress(String completedCsv, int streak, String lastPlayDate) {
        if (completedCsv != null && !completedCsv.isBlank())
            for (String id : completedCsv.split(",")) if (!id.isBlank()) completed.add(id.trim().toUpperCase());
        this.streak = Math.max(0, streak);
        this.lastPlayDate = lastPlayDate == null ? "" : lastPlayDate;
    }

    public String toFileLine() {
        return clean(username) + "|" + clean(password) + "|" + xp + "|" + hearts + "|" + unlockedStage
                + "|" + clean(avatarJson) + "|" + String.join(",", completed)
                + "|" + streak + "|" + clean(lastPlayDate);
    }

    private String clean(String value) {
        return value.replace("|", "").replace("\n", "").replace("\r", "");
    }
}
