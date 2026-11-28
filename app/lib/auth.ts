import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const COOKIE_NAME = "dashboard_session";
export const SESSION_DURATION = 60 * 30;

export function verifyPassword(password: string): boolean {
    const storedHash = process.env.DASHBOARD_PASSWORD_HASH;
    if (!storedHash) throw new Error("DASHBOARD_PASSWORD_HASH is not set");

    const [salt, key] = storedHash.split(":");
    if (!salt || !key) throw new Error("DASHBOARD_PASSWORD_HASH is not valid");

    const correct = Buffer.from(key, "hex");
    const userInput = scryptSync(password, salt, correct.length);

    return correct.length === userInput.length && timingSafeEqual(correct, userInput);
}

function createSessionCookie(token: string): string {
    const secret = process.env.SESSION_SECRET;
    if (!secret) throw new Error("SESSION_SECRET is not set");

    return createHmac("sha256", secret)
        .update(token)
        .digest("hex");
}

export function createSessionToken(): string{
    const expiration = Math.floor(Date.now() / 1000) + SESSION_DURATION;
    const token = String(expiration);
    return `${token}:${createSessionCookie(token)}`;

}

export function verifySessionToken(token?: string): boolean {
    if (!token) return false;

    const [expiration, signature] = token.split(":");
    if (!expiration || !signature) return false;

    const correct = Buffer.from(createSessionCookie(expiration), "hex");
    const userInput = Buffer.from(signature, "hex");

    if (correct.length !== userInput.length || !timingSafeEqual(correct, userInput)) {
        return false;
    }

    return Number(expiration) > Math.floor(Date.now() / 1000);
}