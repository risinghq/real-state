// Server code returns a code; the interface translates it.
export type ErrorCode =
  | "invalidInput"
  | "invalidName"
  | "invalidEmail"
  | "password"
  | "chooseRole"
  | "invalidUser"
  | "reasonTooLong"
  | "ownRole"
  | "banSelf"
  | "ownSessions"
  | "ownPassword"
  | "emailTaken"
  | "refused"
  | "failed";
