import { Lock, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (token: string, email: string) => void;
}

export function AdminLoginModal({ open, onClose, onSuccess }: AdminLoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Login ou senha incorretos.');
        return;
      }
      setEmail('');
      setPassword('');
      onSuccess(data.token, data.email);
    } catch {
      setError('Erro de conexão ao autenticar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241B1E]/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Acesso ao painel administrativo"
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl border border-[#EAE0E3] shadow-2xl p-6 md:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar login"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#6E5F64] hover:bg-[#F6EFF1] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6 space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-[#F6EFF1] flex items-center justify-center text-[#B83B66] mb-3">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#241B1E]">Painel Admin</h2>
          <p className="text-sm text-[#6E5F64]">
            Entre com suas credenciais para gerenciar produtos, pedidos e configurações da Isa Baby.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-[#FDF0F3] border border-[#EBC7D2] text-xs font-medium text-[#9C2F55]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#241B1E] mb-1">
              E-mail
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@x.com"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFAFB] border border-[#EAE0E3] rounded-lg focus:outline-none focus:border-[#B83B66]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[#241B1E] mb-1"
            >
              Senha
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFAFB] border border-[#EAE0E3] rounded-lg focus:outline-none focus:border-[#B83B66]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-sm font-medium text-white bg-[#B83B66] rounded-lg hover:bg-[#9C2F55] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Entrando...' : 'Entrar no painel'}
          </button>
        </form>
      </div>
    </div>
  );
}
