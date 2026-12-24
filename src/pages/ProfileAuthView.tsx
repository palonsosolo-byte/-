import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react';

interface ProfileAuthViewProps {
  profileNames: string[];
  onRegister: (name: string, password: string) => Promise<void>;
  onLogin: (name: string, password: string) => Promise<void>;
}

export function ProfileAuthView({
  profileNames,
  onRegister,
  onLogin,
}: ProfileAuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (mode === 'register' && password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') await onRegister(name, password);
      else await onLogin(name, password);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось войти в профиль');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-md-surface text-ink flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[28px] bg-md-container-low border border-md-outline-variant/60 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center font-display font-bold text-xl">
            Y
          </span>
          <div>
            <p className="text-xs uppercase tracking-wider text-sage font-semibold">YarnMate</p>
            <h1 className="font-display text-2xl font-semibold text-ink">
              {mode === 'login' ? 'Вход в профиль' : 'Новый профиль'}
            </h1>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-full bg-md-container-highest p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`h-10 rounded-full text-sm font-semibold transition-colors ${
              mode === 'login' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'
            }`}
          >
            Войти
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`h-10 rounded-full text-sm font-semibold transition-colors ${
              mode === 'register' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'
            }`}
          >
            Зарегистрироваться
          </button>
        </div>

        {profileNames.length > 0 && mode === 'login' && (
          <p className="mt-4 text-xs text-ink-muted">
            На устройстве: {profileNames.join(', ')}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-ink">Имя профиля</span>
            <span className="mt-2 flex items-center gap-2 h-12 rounded-xl border border-md-outline-variant bg-surface px-3.5">
              <UserRound className="w-4 h-4 text-ink-muted" />
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="username"
                required
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="Например, Мария"
              />
            </span>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-ink">Пароль</span>
            <span className="mt-2 flex items-center gap-2 h-12 rounded-xl border border-md-outline-variant bg-surface px-3.5">
              <LockKeyhole className="w-4 h-4 text-ink-muted" />
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'register' ? 6 : undefined}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="Минимум 6 символов"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                className="text-ink-muted"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </span>
          </label>

          {mode === 'register' && (
            <label className="block">
              <span className="text-sm font-medium text-ink">Повторите пароль</span>
              <span className="mt-2 flex items-center gap-2 h-12 rounded-xl border border-md-outline-variant bg-surface px-3.5">
                <LockKeyhole className="w-4 h-4 text-ink-muted" />
                <input
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </span>
            </label>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-rust/10 px-3.5 py-3 text-sm text-rust">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 rounded-full bg-sage text-white text-sm font-semibold disabled:opacity-60"
          >
            {busy
              ? 'Подождите…'
              : mode === 'login'
                ? 'Войти'
                : 'Создать профиль'}
          </button>
        </form>

        <p className="mt-5 text-xs leading-relaxed text-ink-muted text-center">
          Профиль хранится только на этом устройстве. Пароль защищён хешем, но он не заменяет серверную регистрацию.
        </p>
      </div>
    </main>
  );
}
