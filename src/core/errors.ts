/** An expected failure, shown to the user as a plain message. */
export class SpendBenchError extends Error {}

/** The local setup is at fault, not the challenge, the user's input or the solution. */
export class InfrastructureError extends SpendBenchError {}
