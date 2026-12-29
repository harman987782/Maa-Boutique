import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useStore } from '../context/StoreContext';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { showToast } = useStore();

  const [newPassword, setNewPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setDone(true);
      showToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 page-transition">
      <div className="bg-white border border-[#D8BEA3] p-8 space-y-5">
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#AF8B5C] mb-1">
            Account Security
          </p>
          <h1 className="font-serif text-3xl text-[#382923]">Reset Password</h1>
        </div>

        {done ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-[#765548]">
              Your password has been updated. You can now sign in with your new password.
            </p>
            <Link
              to="/account"
              className="inline-block px-7 py-3 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em]"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                {error}
              </p>
            )}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#765548] mb-1">
                New Password (min 6 chars)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D8BEA3] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !token}
              className="w-full py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
