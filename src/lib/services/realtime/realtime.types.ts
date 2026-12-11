export type RealtimeMessage = string;

export interface RealtimeEvents {
  message: (message: RealtimeMessage) => void;
}
