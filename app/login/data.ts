export const loginPageContent = {
  logoAlt: "GRC Brown",
  title: "Dashboard sign in",
  description: "Use your dashboard account credentials.",
  emailLabel: "Email",
  passwordLabel: "Password",
  signingIn: "Signing in...",
  submit: "Sign in",
};

export async function submitLogin(email: FormDataEntryValue | null, password: FormDataEntryValue | null) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const result = (await response.json()) as { error?: string };
  return {
    ok: response.ok,
    error: result.error,
  };
}
