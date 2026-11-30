public abstract class Minigame {
    protected String id;
    protected String title;
    protected String topic;
    protected int stage;
    protected String prompt;
    protected String correctAnswer;
    protected int baseXp;

    public Minigame(String id, String title, String topic, int stage,
                    String prompt, String correctAnswer, int baseXp) {
        this.id = id;
        this.title = title;
        this.topic = topic;
        this.stage = stage;
        this.prompt = prompt;
        this.correctAnswer = correctAnswer;
        this.baseXp = baseXp;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getTopic() { return topic; }
    public int getStage() { return stage; }
    public String getPrompt() { return prompt; }
    public int getBaseXp() { return baseXp; }

    public abstract boolean evaluateAnswer(String answer);
    public abstract int calculateXP(boolean correct);

    public String toJson() {
        return "{\"id\":\"" + JsonUtil.escape(id) + "\","
                + "\"title\":\"" + JsonUtil.escape(title) + "\","
                + "\"topic\":\"" + JsonUtil.escape(topic) + "\","
                + "\"stage\":" + stage + ","
                + "\"prompt\":\"" + JsonUtil.escape(prompt) + "\","
                + "\"type\":\"" + getClass().getSimpleName() + "\"}";
    }

    public String toFileLine() {
        String type = this instanceof BugHunterGame ? "BUG"
                : this instanceof OutputPredictorGame ? "OUTPUT" : "BLOCKS";
        return type + "|" + id + "|" + title.replace("|", " ") + "|" + topic.replace("|", " ")
                + "|" + stage + "|" + prompt.replace("|", " ")
                + "|" + correctAnswer.replace("|", " ") + "|" + baseXp;
    }
}
