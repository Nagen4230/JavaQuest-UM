public class OutputPredictorGame extends Minigame {
    public OutputPredictorGame(String id, String title, String topic, int stage,
                               String prompt, String answer, int xp) {
        super(id, title, topic, stage, prompt, answer, xp);
    }

    @Override
    public boolean evaluateAnswer(String answer) {
        if (answer == null) return false;
        return normalize(answer).equals(normalize(correctAnswer));
    }

    @Override
    public int calculateXP(boolean correct) {
        return correct ? baseXp : 0;
    }

    private String normalize(String value) {
        return value.replaceAll("\\s+", "").toLowerCase();
    }
}
