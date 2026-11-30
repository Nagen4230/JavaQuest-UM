import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.FileReader;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;

public class FileManager {
    private final String dataDirectory;

    public FileManager(String dataDirectory) {
        this.dataDirectory = dataDirectory;
        new File(dataDirectory).mkdirs();
    }

    public void loadPlayers(PlayerManager manager) {
        File file = new File(dataDirectory, "players.txt");
        if (!file.exists()) return;
        try (BufferedReader reader = new BufferedReader(new FileReader(file, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.isBlank()) continue;
                String[] p = line.split("\\|", -1);
                if (p.length < 5) continue;
                try {
                    Player player = new Player(p[0], p[1], Integer.parseInt(p[2]),
                            Integer.parseInt(p[3]), Integer.parseInt(p[4]));
                    if (p.length >= 6) player.setAvatarJson(p[5]);
                    // Optional newer fields: completed games, streak, last play date.
                    String completed = p.length >= 7 ? p[6] : "";
                    if (p.length < 7) {
                        // Old save file: every stage below the unlocked one was already cleared.
                        StringBuilder inferred = new StringBuilder();
                        for (int s = 1; s < player.getUnlockedStage(); s++)
                            inferred.append(inferred.length() > 0 ? "," : "").append("G0").append(s);
                        completed = inferred.toString();
                    }
                    int streak = 0;
                    if (p.length >= 8) { try { streak = Integer.parseInt(p[7]); } catch (NumberFormatException ignored) { } }
                    player.restoreProgress(completed, streak, p.length >= 9 ? p[8] : "");
                    manager.addLoadedPlayer(player);
                } catch (NumberFormatException bad) {
                    System.err.println("Skipping corrupted players.txt line: " + line);
                }
            }
        } catch (Exception ex) {
            System.err.println("Could not load players.txt: " + ex.getMessage());
        }
    }

    public void savePlayers(PlayerManager manager) {
        File target = new File(dataDirectory, "players.txt");
        File temp = new File(dataDirectory, "players.txt.tmp");
        try (PrintWriter writer = new PrintWriter(temp, StandardCharsets.UTF_8)) {
            for (int i = 0; i < manager.getPlayerCount(); i++)
                writer.println(manager.getPlayers()[i].toFileLine());
        } catch (Exception ex) {
            System.err.println("Could not save players.txt: " + ex.getMessage());
            return;
        }
        try {
            // Write-then-rename so a crash never leaves a half-written save file.
            Files.move(temp.toPath(), target.toPath(), StandardCopyOption.REPLACE_EXISTING);
        } catch (Exception ex) {
            System.err.println("Could not replace players.txt: " + ex.getMessage());
        }
    }

    public void saveGames(GameManager manager) {
        try (PrintWriter writer = new PrintWriter(new File(dataDirectory, "games.txt"), StandardCharsets.UTF_8)) {
            for (int i = 0; i < manager.getGameCount(); i++)
                writer.println(manager.getGames()[i].toFileLine());
        } catch (Exception ex) {
            System.err.println("Could not save games.txt: " + ex.getMessage());
        }
    }

    public void appendHistory(String line) {
        try (PrintWriter writer = new PrintWriter(new java.io.OutputStreamWriter(
                new FileOutputStream(new File(dataDirectory, "history.txt"), true), StandardCharsets.UTF_8))) {
            writer.println(line);
        } catch (Exception ex) {
            System.err.println("Could not append history.txt: " + ex.getMessage());
        }
    }
}
