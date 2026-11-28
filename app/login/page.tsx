"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();

    async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Login failed");
                return;
            }
            router.push("/dashboard");
            router.refresh();
        
    } catch {
        setError("An error occurred. Please try again.");
    } finally {
        setLoading(false);
    }
}

    return (
        <main
            className="fixed inset-0 flex items-center justify-center px-4"
            style={{
                background:
                "linear-gradient(135deg, #0f1e3d 0%, #1a3a6b 50%, #0d2a52 100%)",
            }}
        >
            <div 
            className = "w-full max-w-[600px] min-h-[600px] space-y-12 rounded-xl border text-center shadow-lg px-[48px] py-[52px] backdrop-blur-12px"
            style = {{ 
                boxShadow: "0px 24px 60px rgba(0, 0, 0, 0.4)",
                background: "rgba(255,255,255,0.05)",
                border: "solid rgba(255, 255, 255, 0.12)"
                }}>
                <h2 className = "text-white"> GRC Brown </h2>
                <div 
                className = "mx-auto flex items-center justify-center h-20 w-20 rounded-full text-[22px]"
                style = {{
                    background: "rgba(42, 180, 192, 0.15)",
                    border: "1px solid rgba(42, 180, 192, 0.3)",
                }}
                >
                    🔒
                </div>

                <form onSubmit = {handleLogin}>
                    <input
                    id = "password"
                    type = "password"
                    placeholder = "Enter password"
                    value = {password}
                    onChange = {(e) => setPassword(e.target.value)}
                    className = "w-full rounded-lg px-[18px] mb-6 py-[14px] border border-white border-solid focus:border-[#2ab4c0] focus:outline-none backdrop-blur-md "
                    style = {{
                        background: "rgba(255, 255, 255, 0.12)",
                        boxSizing: "border-box"
                    }}
                    />

                    <div
                        className = "mb-[12px] mt-6 min-h-[16px], text-[#ff6b6b] text-[12px]"
                    >
                        {error}
                    </div>

                    <button
                        type = "submit"
                        disabled = {loading}
                        className = "w-full px-14 py-4 mt-6 cursor-pointer rounded-lg font-semibold text-[15px] text-white"
                        style = {{
                            background: "linear-gradient(135deg, #2ab4c0, #1a9aaa)"
                        }}
                    >
                        {loading ? "Logging in" : "Access Dashboard"}
                    </button>

                </form>
            </div>
        </main>
    )
}