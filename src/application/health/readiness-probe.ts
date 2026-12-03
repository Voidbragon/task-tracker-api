export abstract class ReadinessProbe {
  abstract check(): Promise<void>;
}
