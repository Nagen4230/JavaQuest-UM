public class CodeBlocksGame extends Minigame {
    public CodeBlocksGame(String id, String title, String topic, int stage,
                          String prompt, String answer, int xp) {
        super(id, title, topic, stage, prompt, answer, xp);
    }

    @Override
    public boolean evaluateAnswer(String answer) {
        if (answer == null) return false;
        return answer.replaceAll("\\s+", "").equals(correctAnswer.replaceAll("\\s+", ""));
    }

    @Override
    public int calculateXP(boolean correct) {
        return correct ? baseXp : 0;
    }
}
