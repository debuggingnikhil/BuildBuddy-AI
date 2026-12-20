package BuildBuddyAI.exception;

public class InvalidPlanDataException extends RuntimeException {
    public InvalidPlanDataException(String message) {
        super(message);
    }

    public InvalidPlanDataException(String message, Throwable cause) {
        super(message, cause);
    }
}
