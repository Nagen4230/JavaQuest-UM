public class AttemptLog {
    private String username;
    private String gameId;
    private String submittedAnswer;
    private boolean correct;
    private int xpEarned;
    private String timestamp;

    public AttemptLog(String username, String gameId, String submittedAnswer,
                      boolean correct, int xpEarned, String timestamp) {
        this.username = username;
        this.gameId = gameId;
        this.submittedAnswer = submittedAnswer;
        this.correct = correct;
        this.xpEarned = xpEarned;
        this.timestamp = timestamp;
    }

    public String toFileLine() {
        return clean(username) + "|" + clean(gameId) + "|" + clean(submittedAnswer) + "|"
                + correct + "|" + xpEarned + "|" + clean(timestamp);
    }

    private String clean(String value) {
        return value.replace("|", " ").replace("\n", " ").replace("\r", " ");
    }
}
