export class OrderError extends Error {
  constructor(
    public code: "not_found" | "conflict" | "invalid",
    message: string,
  ) {
    super(message);
  }
}
