/**
 * The stored answer may contain several accepted snippets separated by ";;".
 * The student's code is compared with comments and whitespace removed, so
 * "while (i<=n)" and "while(i <= n)" are both accepted, but a snippet that
 * only appears inside a comment is not.
 */
public class BugHunterGame extends Minigame {
    public BugHunterGame(String id, String title, String topic, int stage,
                         String prompt, String answer, int xp) {
        super(id, title, topic, stage, prompt, answer, xp);
    }

    @Override
    public boolean evaluateAnswer(String answer) {
        if (answer == null) return false;
        String code = stripCommentsAndSpaces(answer);
        String[] accepted = correctAnswer.split(";;");
        for (int i = 0; i < accepted.length; i++) {
            String token = stripCommentsAndSpaces(accepted[i]);
            if (!token.isEmpty() && code.contains(token)) return true;
        }
        return false;
    }

    @Override
    public int calculateXP(boolean correct) {
        return correct ? baseXp : 0;
    }

    private static String stripCommentsAndSpaces(String s) {
        return s.replaceAll("(?s)/\\*.*?\\*/", "")
                .replaceAll("//[^\\n]*", "")
                .replaceAll("\\s+", "")
                .toLowerCase();
    }
}
