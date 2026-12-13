import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.passwordConfirm) {
      setError("Пароли не совпадают");
      return;
    }

    setLoading(true);
    try {
      await register(form.username, form.email, form.password, form.passwordConfirm);
      navigate("/profile");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <h1 className="text-3xl font-bold mb-2">Регистрация</h1>
          <p className="text-muted mb-6">Создай новый аккаунт</p>

          {error && (
            <div role="alert" className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-username" className="block text-sm mb-2">Имя пользователя</label>
              <input
                type="text"
                className="input"
                id="register-username"
                autoComplete="username"
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
                required
                minLength={3}
                maxLength={50}
              />
            </div>
            <div>
              <label htmlFor="register-email" className="block text-sm mb-2">Электронная почта</label>
              <input
                type="email"
                className="input"
                id="register-email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="register-password" className="block text-sm mb-2">Пароль</label>
              <input
                type="password"
                className="input"
                id="register-password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                required
                minLength={8}
                maxLength={128}
              />
            </div>
            <div>
              <label htmlFor="register-password-confirm" className="block text-sm mb-2">Повторите пароль</label>
              <input
                type="password"
                className="input"
                id="register-password-confirm"
                autoComplete="new-password"
                value={form.passwordConfirm}
                onChange={(e) => update("passwordConfirm", e.target.value)}
                required
                minLength={8}
                maxLength={128}
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Создание..." : "Создать аккаунт"}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted text-center">
            Уже есть аккаунт?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
