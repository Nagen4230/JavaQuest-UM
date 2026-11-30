class EmptyAnswerException extends Exception {
    public EmptyAnswerException(String message) { super(message); }
}
class StageLockedException extends Exception {
    public StageLockedException(String message) { super(message); }
}
class OutOfLivesException extends Exception {
    public OutOfLivesException(String message) { super(message); }
}
class StorageFullException extends Exception {
    public StorageFullException(String message) { super(message); }
}
