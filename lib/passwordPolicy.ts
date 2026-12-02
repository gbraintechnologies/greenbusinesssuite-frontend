import * as yup from "yup";

/** SRS password standard: length plus mixed case, a number, and a symbol. */
export const PASSWORD_MIN_LENGTH = 8;

/** Green Account numeric PIN. */
export const PIN_MIN_LENGTH = 4;
export const PIN_MAX_LENGTH = 6;

export const PASSWORD_POLICY_MESSAGE =
  "Use at least 8 characters with an uppercase letter, a lowercase letter, a number, and a special character";

export const PIN_POLICY_MESSAGE = "PIN must be 4 to 6 digits";

export const CREDENTIAL_MESSAGE =
  "Use a 4–6 digit PIN, or a password of at least 8 characters with uppercase, lowercase, a number, and a special character";

export const PASSWORD_POLICY_SUMMARY =
  "8+ character password, or a 4–6 digit PIN";

export type SecretMode = "password" | "pin";

export type PasswordCheck = {
  label: string;
  ok: boolean;
};

export function passwordChecks(password: string): PasswordCheck[] {
  return [
    {
      label: "At least 8 characters",
      ok: password.length >= PASSWORD_MIN_LENGTH,
    },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter", ok: /[a-z]/.test(password) },
    { label: "One number", ok: /\d/.test(password) },
    {
      label: "One special character",
      ok: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function pinChecks(pin: string): PasswordCheck[] {
  return [
    {
      label: "4 to 6 digits",
      ok: pin.length >= PIN_MIN_LENGTH && pin.length <= PIN_MAX_LENGTH,
    },
    { label: "Numbers only", ok: pin.length > 0 && /^\d+$/.test(pin) },
  ];
}

export function isStrongPassword(value?: string | null) {
  if (!value) return false;
  return passwordChecks(value).every((check) => check.ok);
}

export function isNumericPin(value?: string | null) {
  if (!value) return false;
  return new RegExp(`^\\d{${PIN_MIN_LENGTH},${PIN_MAX_LENGTH}}$`).test(value);
}

/** Green Account accepts either a complex password or a numeric PIN. */
export function isAcceptedSecret(value?: string | null) {
  return isStrongPassword(value) || isNumericPin(value);
}

export function secretChecks(value: string, mode: SecretMode) {
  return mode === "pin" ? pinChecks(value) : passwordChecks(value);
}

export function strongPasswordField(requiredMessage = "Password or PIN is required") {
  return yup
    .string()
    .required(requiredMessage)
    .test("credential-policy", CREDENTIAL_MESSAGE, (value) =>
      isAcceptedSecret(value)
    );
}

export function secretField(
  mode: SecretMode,
  requiredMessage = "This field is required"
) {
  const message = mode === "pin" ? PIN_POLICY_MESSAGE : PASSWORD_POLICY_MESSAGE;
  return yup
    .string()
    .required(requiredMessage)
    .test("secret-mode", message, (value) =>
      mode === "pin" ? isNumericPin(value) : isStrongPassword(value)
    );
}
