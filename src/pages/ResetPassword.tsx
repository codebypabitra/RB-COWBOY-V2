import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { callGasApi, formatApiError } from '../lib/api';
import { ASSETS } from '../lib/assets';

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export default function ResetPassword() {
  const { token: paramToken } = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryToken =
    searchParams.get('token') || searchParams.get('t') || searchParams.get('reset_token') || '';
  const detectedToken = (paramToken || queryToken || '').trim();
  const initialEmail = (searchParams.get('email') || '').trim();

  const [mode, setMode] = useState<'reset' | 'forgot'>('reset');
  const [token, setToken] = useState(detectedToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetDone, setResetDone] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [countdown, setCountdown] = useState(5);

  const [requestEmail, setRequestEmail] = useState(initialEmail);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  useEffect(() => {
    if (detectedToken) {
      setToken(detectedToken);
      setMode('reset');
    }
  }, [detectedToken]);

  useEffect(() => {
    if (!resetDone) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/login');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [resetDone, navigate]);

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    const trimmed = requestEmail.trim();
    if (!trimmed) {
      setForgotError('Email address is required.');
      return;
    }
    if (!EMAIL_RE.test(trimmed)) {
      setForgotError('Please enter a valid email address (e.g. lead@pmec.ac.in).');
      return;
    }

    setSendingEmail(true);
    try {
      const data = await callGasApi<{ message?: string }>('forgotPassword', {
        email: trimmed,
        appUrl: window.location.origin,
      });
      setForgotMessage(
        data?.message ||
          'Password reset instructions have been sent to your email if an eligible account exists.'
      );
      setForgotSent(true);
    } catch (err) {
      setForgotError(formatApiError(err, 'Failed to send reset email. Please try again.'));
    } finally {
      setSendingEmail(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    const trimmedToken = token.trim();
    if (!trimmedToken) {
      setResetError('Reset token is required. Please check the link from your email.');
      return;
    }
    if (trimmedToken.length < 32) {
      setResetError('Invalid reset token. Token must be at least 32 characters.');
      return;
    }
    if (!newPassword) {
      setResetError('New password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setResetError('Password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setResetError('Password must contain at least one letter and one number.');
      return;
    }
    if (newPassword.length > 256) {
      setResetError('Password cannot exceed 256 characters.');
      return;
    }
    if (!confirmPassword) {
      setResetError('Please confirm your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setResetting(true);
    try {
      const data = await callGasApi<{ message?: string }>('resetPassword', {
        token: trimmedToken,
        new_password: newPassword,
      });
      setSuccessMsg(
        data?.message ||
          'Password updated successfully. You can now log in with your new password.'
      );
      setResetDone(true);
      setResetError('');
    } catch (err) {
      setResetError(
        formatApiError(
          err,
          'Failed to reset password. The reset link may be invalid or expired. Please request a new link.'
        )
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip font-['VT323',monospace] text-[#e8e8e8] text-[22px]">
      <div
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#0b1021]"
        aria-hidden="true"
      >
        <img
          src={ASSETS.loginBg}
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/35 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 pointer-events-none" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col justify-between">
        <Navbar />

        <main className="relative mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-3 pt-24 pb-16 sm:px-6">
          <header className="mb-6 flex flex-col items-center text-center">
            <Link to="/" aria-label="ROBOMANIA 2K27 Home">
              <img
                src={ASSETS.logo}
                alt="ROBOMANIA 2K27"
                className="block h-auto w-48 sm:w-60 drop-shadow-[0_6px_0_rgba(0,0,0,0.5)] transition-transform hover:scale-105"
              />
            </Link>
            <h1 className="sr-only">ROBOMANIA 2K27 Reset Password</h1>
          </header>

          <div className="w-full bg-[#2b1c12]/95 border-4 border-black shadow-[inset_4px_4px_0_#6e4a2e,inset_-4px_-4px_0_#160d07,0_12px_0_rgba(0,0,0,0.45)]">
            <div className="h-5 w-full border-b-4 border-black overflow-hidden flex flex-col" aria-hidden="true">
              <div className="h-2.5 w-full bg-[#d99326]" />
              <div className="h-2.5 w-full bg-[repeating-linear-gradient(90deg,#b86f18_0px,#b86f18_16px,#995710_16px,#995710_32px)]" />
            </div>

            <div className="p-5 sm:p-8">
              <div className="mb-6 flex items-center justify-center gap-3">
                <svg viewBox="0 0 8 8" className="w-8 h-8 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
                  <rect x="0" y="0" width="8" height="2" fill="#3a2a1a" />
                  <rect x="0" y="2" width="1" height="1" fill="#3a2a1a" />
                  <rect x="7" y="2" width="1" height="1" fill="#3a2a1a" />
                  <rect x="1" y="2" width="6" height="1" fill="#c68a63" />
                  <rect x="0" y="3" width="8" height="1" fill="#c68a63" />
                  <rect x="0" y="4" width="1" height="1" fill="#c68a63" />
                  <rect x="1" y="4" width="1" height="1" fill="#ffffff" />
                  <rect x="2" y="4" width="1" height="1" fill="#3b4bb5" />
                  <rect x="3" y="4" width="2" height="1" fill="#c68a63" />
                  <rect x="5" y="4" width="1" height="1" fill="#3b4bb5" />
                  <rect x="6" y="4" width="1" height="1" fill="#ffffff" />
                  <rect x="7" y="4" width="1" height="1" fill="#c68a63" />
                  <rect x="0" y="5" width="8" height="1" fill="#c68a63" />
                  <rect x="0" y="6" width="2" height="1" fill="#c68a63" />
                  <rect x="2" y="6" width="4" height="1" fill="#7a4a30" />
                  <rect x="6" y="6" width="2" height="1" fill="#c68a63" />
                  <rect x="0" y="7" width="8" height="1" fill="#c68a63" />
                </svg>
                <h2 className="font-['Press_Start_2P',monospace] text-sm sm:text-base text-white [text-shadow:3px_3px_0_#000]">
                  {resetDone
                    ? 'PASSWORD RESET'
                    : mode === 'forgot'
                      ? 'REQUEST RESET LINK'
                      : 'SET NEW PASSWORD'}
                </h2>
              </div>

              {resetDone ? (
                <div className="space-y-5 text-center">
                  <div className="bg-[#0d2d14] border-[3px] border-[#32d246] text-[#9affaf] p-5 text-[21px] leading-relaxed shadow-[inset_2px_2px_0_#4fe265,inset_-2px_-2px_0_#1a5c28]">
                    <p className="font-['Press_Start_2P',monospace] text-[12px] text-[#55c038] mb-3 [text-shadow:1px_1px_0_#000]">
                      SUCCESS!
                    </p>
                    <p className="text-white text-[23px] font-bold mb-2">
                      {successMsg || 'Password updated successfully!'}
                    </p>
                    <p className="text-[19px] text-[#C5C9BE]">
                      Your account password has been updated. You can now sign in with your new
                      credentials.
                    </p>
                    <p className="mt-3 text-[#ffd56b] ww-timer-font text-[14px] tracking-wider">
                      Redirecting to login in {countdown}s...
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="ww-btn ww-btn-green w-full py-4 px-5 min-h-[56px] text-[13px]"
                  >
                    PROCEED TO LOGIN
                    <svg className="w-3.5 h-3.5" viewBox="0 0 8 8" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
                      <path d="M2 1h1v6H2zM3 2h1v4H3zM4 3h1v2H4z" />
                    </svg>
                  </button>
                </div>
              ) : mode === 'forgot' ? (
                <div>
                  {forgotSent ? (
                    <div className="space-y-5 text-center">
                      <div className="bg-[#0d2d14] border-[3px] border-[#32d246] text-[#9affaf] p-5 text-[21px] leading-relaxed">
                        <p className="font-['Press_Start_2P',monospace] text-[11px] text-[#55c038] mb-2 [text-shadow:1px_1px_0_#000]">
                          INSTRUCTIONS DISPATCHED
                        </p>
                        <p className="mb-2 text-white">{forgotMessage}</p>
                        <p className="text-[19px] text-[#C5C9BE]">
                          Check your email inbox (and spam folder) for the password reset link.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotSent(false);
                          setMode('reset');
                        }}
                        className="ww-btn ww-btn-purple w-full py-4 px-4 min-h-[54px] text-[13px]"
                      >
                        ENTER RESET TOKEN
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleForgotSubmit} className="space-y-5" noValidate>
                      <p className="text-center text-[20px] text-[#C5C9BE] leading-relaxed">
                        Enter your registered account email to receive a password reset link.
                      </p>
                      <div>
                        <label htmlFor="requestEmail" className="block mb-1.5 text-[#f1f1f1] text-[22px]">
                          Account Email
                        </label>
                        <div className="relative">
                          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9a9a9a] pointer-events-none" viewBox="0 0 8 8" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
                            <path d="M0 1h8v1H0zM0 6h8v1H0zM0 1h1v6H0zM7 1h1v6H7zM1 2h1v1H1zM2 3h1v1H2zM3 4h2v1H3zM5 3h1v1H5zM6 2h1v1H6z" />
                          </svg>
                          <input
                            id="requestEmail"
                            name="requestEmail"
                            type="email"
                            autoComplete="email"
                            value={requestEmail}
                            onChange={(e) => {
                              setRequestEmail(e.target.value);
                              if (forgotError) setForgotError('');
                            }}
                            placeholder="user@example.com"
                            className="block w-full min-h-[50px] rounded-none bg-[#160e08] text-white font-['VT323',monospace] text-[23px] leading-snug py-2 pl-11 pr-3 border-[3px] border-black shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] caret-[#d98a1c] placeholder-[#8f7763] focus:outline-none focus:ring-2 focus:ring-[#d98a1c] transition-shadow"
                          />
                        </div>
                        {forgotError && (
                          <p
                            role="alert"
                            className="mt-2 bg-[#2d0d0d] border-[3px] border-[#d23232] text-[#ff9a9a] p-2 text-center text-[20px] leading-tight"
                          >
                            {forgotError}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={sendingEmail}
                        className="ww-btn ww-btn-green w-full py-4 px-5 min-h-[56px] text-[13px]"
                      >
                        {sendingEmail ? 'SENDING EMAIL...' : 'SEND RESET LINK'}
                        <svg className="w-3.5 h-3.5" viewBox="0 0 8 8" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
                          <path d="M2 1h1v6H2zM3 2h1v4H3zM4 3h1v2H4z" />
                        </svg>
                      </button>

                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={() => setMode('reset')}
                          className="text-[#7fb8ff] hover:text-white underline text-[20px] cursor-pointer"
                        >
                          Already have a reset token? Enter it here
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <form onSubmit={handleResetSubmit} className="space-y-5" noValidate>
                  {detectedToken ? (
                    <div className="bg-[#1e130c] border-2 border-black p-3 text-center text-[19px] text-[#F2C14E] shadow-[inset_2px_2px_0_#0a0502]">
                      <span className="font-['Press_Start_2P',monospace] text-[9px] mr-2 text-[#55c038]">
                        [TOKEN DETECTED]
                      </span>
                      <span className="text-[#9a9a9a] truncate max-w-xs inline-block align-bottom font-mono text-[16px]">
                        {token.slice(0, 10)}...{token.slice(-8)}
                      </span>
                      {initialEmail && (
                        <p className="text-[#C5C9BE] text-[18px] mt-1">
                          Account: <span className="text-white underline">{initialEmail}</span>
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="token" className="block mb-1.5 text-[#f1f1f1] text-[22px]">
                        Reset Token *
                      </label>
                      <input
                        id="token"
                        name="token"
                        type="text"
                        value={token}
                        onChange={(e) => {
                          setToken(e.target.value);
                          if (resetError) setResetError('');
                        }}
                        placeholder="Paste reset token from email"
                        className="block w-full min-h-[50px] rounded-none bg-[#160e08] text-white font-mono text-[16px] leading-snug py-2 px-3 border-[3px] border-black shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] caret-[#d98a1c] placeholder-[#8f7763] focus:outline-none focus:ring-2 focus:ring-[#d98a1c] transition-shadow"
                      />
                      <p className="text-[#9a9a9a] text-[18px] mt-1">
                        Found in the password recovery email link.
                      </p>
                    </div>
                  )}

                  <div>
                    <label htmlFor="newPassword" className="block mb-1.5 text-[#f1f1f1] text-[22px]">
                      New Password *
                    </label>
                    <div className="relative">
                      <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9a9a9a] pointer-events-none" viewBox="0 0 8 8" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
                        <path d="M2 0h4v1H2zM2 1h1v2H2zM5 1h1v2H5zM1 3h6v5H1zM3 4h2v2H3z" />
                      </svg>
                      <input
                        id="newPassword"
                        name="newPassword"
                        type={showNew ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (resetError) setResetError('');
                        }}
                        placeholder="••••••••••••"
                        className="block w-full min-h-[50px] rounded-none bg-[#160e08] text-white font-['VT323',monospace] text-[23px] leading-snug py-2 pl-11 pr-24 border-[3px] border-black shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] caret-[#d98a1c] placeholder-[#8f7763] focus:outline-none focus:ring-2 focus:ring-[#d98a1c] transition-shadow"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((prev) => !prev)}
                        aria-label={showNew ? 'Hide password' : 'Show password'}
                        className="ww-btn ww-btn-wood ww-btn-compact absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-[10px] hover:-translate-y-1/2 active:-translate-y-1/2"
                      >
                        {showNew ? 'HIDE' : 'SHOW'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block mb-1.5 text-[#f1f1f1] text-[22px]">
                      Confirm New Password *
                    </label>
                    <div className="relative">
                      <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9a9a9a] pointer-events-none" viewBox="0 0 8 8" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
                        <path d="M2 0h4v1H2zM2 1h1v2H2zM5 1h1v2H5zM1 3h6v5H1zM3 4h2v2H3z" />
                      </svg>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (resetError) setResetError('');
                        }}
                        placeholder="••••••••••••"
                        className="block w-full min-h-[50px] rounded-none bg-[#160e08] text-white font-['VT323',monospace] text-[23px] leading-snug py-2 pl-11 pr-24 border-[3px] border-black shadow-[inset_3px_3px_0_#0a0502,inset_-3px_-3px_0_#523622] caret-[#d98a1c] placeholder-[#8f7763] focus:outline-none focus:ring-2 focus:ring-[#d98a1c] transition-shadow"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={showConfirm ? 'Hide password' : 'Show password'}
                        className="ww-btn ww-btn-wood ww-btn-compact absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-[10px] hover:-translate-y-1/2 active:-translate-y-1/2"
                      >
                        {showConfirm ? 'HIDE' : 'SHOW'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#1e130c] border-2 border-black p-3 text-[19px] space-y-1 shadow-[inset_2px_2px_0_#0a0502]">
                    <p className="font-['Press_Start_2P',monospace] text-[10px] text-[#F2C14E] mb-2 [text-shadow:1px_1px_0_#000]">
                      PASSWORD REQUIREMENTS:
                    </p>
                    <div
                      className={`flex items-center gap-2 ${
                        newPassword.length >= 12 ? 'text-[#55c038]' : 'text-[#9a9a9a]'
                      }`}
                    >
                      <span>{newPassword.length >= 12 ? '✔' : '■'}</span>
                      <span>At least 12 characters (required by server)</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 ${
                        /[A-Za-z]/.test(newPassword) ? 'text-[#55c038]' : 'text-[#9a9a9a]'
                      }`}
                    >
                      <span>{/[A-Za-z]/.test(newPassword) ? '✔' : '■'}</span>
                      <span>Contains at least one letter</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 ${
                        /[\d\W_]/.test(newPassword) ? 'text-[#55c038]' : 'text-[#9a9a9a]'
                      }`}
                    >
                      <span>{/[\d\W_]/.test(newPassword) ? '✔' : '■'}</span>
                      <span>Contains numbers or special characters</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 ${
                        confirmPassword && newPassword === confirmPassword
                          ? 'text-[#55c038]'
                          : 'text-[#9a9a9a]'
                      }`}
                    >
                      <span>{confirmPassword && newPassword === confirmPassword ? '✔' : '■'}</span>
                      <span>Passwords match</span>
                    </div>
                  </div>

                  {resetError && (
                    <div
                      role="alert"
                      className="bg-[#2d0d0d] border-[3px] border-[#d23232] text-[#ff9a9a] p-3 text-center text-[20px] leading-tight shadow-[inset_2px_2px_0_#501a1a]"
                    >
                      {resetError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={resetting}
                    className="ww-btn ww-btn-green w-full py-4 px-5 min-h-[56px] text-[13px]"
                  >
                    {resetting ? 'UPDATING PASSWORD...' : 'UPDATE PASSWORD'}
                    <svg className="w-3.5 h-3.5" viewBox="0 0 8 8" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
                      <path d="M2 1h1v6H2zM3 2h1v4H3zM4 3h1v2H4z" />
                    </svg>
                  </button>
                </form>
              )}

              <div className="mt-6 pt-5 border-t border-[#333] text-center space-y-2 text-[20px] text-[#9a9a9a]">
                {mode === 'reset' ? (
                  <p>
                    Reset link expired or invalid?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setResetError('');
                        setMode('forgot');
                      }}
                      className="text-[#7fb8ff] hover:text-white underline cursor-pointer"
                    >
                      Request a new link
                    </button>
                  </p>
                ) : (
                  <p>
                    Already have a token?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setForgotError('');
                        setMode('reset');
                      }}
                      className="text-[#7fb8ff] hover:text-white underline cursor-pointer"
                    >
                      Enter token &amp; reset password
                    </button>
                  </p>
                )}
                <p>
                  Remember your credentials?{' '}
                  <Link
                    to="/login"
                    className="text-[#7fb8ff] hover:text-white underline cursor-pointer"
                  >
                    Back to Member Login
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
