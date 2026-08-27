"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const DEMO_ACCOUNTS = [
  { username: "superadmin", password: "superadmin123", role: "SUPER_ADMIN", label: "Super Admin" },
  { username: "admin", password: "admin123", role: "ADMIN", label: "Admin" },
  { username: "syao_jakarta", password: "syao123", role: "SYAO", label: "SYAO Jakarta" },
  { username: "ahmad", password: "customer123", role: "CUSTOMER", label: "Customer" },
];

function getRedirectPath(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin/analytics";
    case "ADMIN":
    case "SYAO":
      return "/admin";
    case "CUSTOMER":
      return "/customer";
    default:
      return "/";
  }
}

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const success = await login(username, password);
      if (success) {
        const saved = localStorage.getItem("hajj_user");
        if (saved) {
          const user = JSON.parse(saved);
          router.push(getRedirectPath(user.role));
        } else {
          router.push("/");
        }
      } else {
        setError("Username atau password salah");
      }
    } catch {
      setError("Terjadi kesalahan, coba lagi");
    }
    setLoading(false);
  }

  async function handleDemoLogin(account: typeof DEMO_ACCOUNTS[0]) {
    setUsername(account.username);
    setPassword(account.password);
    setError("");
    setLoading(true);
    try {
      const success = await login(account.username, account.password);
      if (success) {
        router.push(getRedirectPath(account.role));
      } else {
        setError(`Gagal login sebagai ${account.label}`);
      }
    } catch {
      setError("Terjadi kesalahan, coba lagi");
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-800">Welcome Back</h1>
          <p className="text-emerald-600/70 mt-2">Masuk ke akun Anda</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                placeholder="Masukkan username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="Masukkan password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-3 rounded-xl hover:bg-emerald-700 disabled:opacity-50 font-medium transition-colors flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Loading..." : "Login"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Belum punya akun?{" "}
            <Link href="/register" className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline">
              Register
            </Link>
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur rounded-2xl shadow-lg p-6 mt-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Demo Accounts</h3>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                onClick={() => handleDemoLogin(account)}
                disabled={loading}
                className="bg-white border border-emerald-200 text-emerald-700 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-50 transition-colors text-left"
              >
                <span className="block font-semibold">{account.label}</span>
                <span className="block text-xs text-gray-500">{account.username}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
