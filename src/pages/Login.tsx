import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { McCube, PIXEL_ICONS, PixelAvatar, PixelSvg } from '../components/MinecraftScene';
import { callGasApi, formatApiError } from '../lib/api';
import { ASSETS } from '../lib/assets';

const EASE = [0.22, 1, 0.36, 1] as const;

const FORM_STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } },
};

const FIELD_ITEM = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

const BTN_VARIANTS = {
  rest: { y: 0 },
  hover: { y: -2 },
  tap: { y: 3 },
};

const LOGIN_CSS = `
.hf4 { --accent:#d98a1c; font-family:'VT323', ui-monospace, monospace; font-size:22px; color:#f3e6d3; }
.hf4 .px { font-family:'Press Start 2P', ui-monospace, monospace; letter-spacing:0; }
.hf4 *, .hf4 *::before, .hf4 *::after { box-sizing:border-box; }
.hf4 .mc-logo { filter:drop-shadow(0 6px 0 rgba(0,0,0,.5)); }
.hf4 .mc-shell {
  background:rgba(43,28,18,.92); border:4px solid #000;
  box-shadow: inset 4px 4px 0 #6e4a2e, inset -4px -4px 0 #160d07, 0 12px 0 rgba(0,0,0,.45);
}
.hf4 .mc-grass {
  height:20px; border-bottom:4px solid #000;
  background:
    linear-gradient(#d99326,#d99326) top / 100% 10px no-repeat,
    repeating-linear-gradient(90deg,#b86f18 0 16px,#995710 16px 32px) 0 10px / 100% 10px no-repeat;
}
.hf4 .mc-title { text-shadow:3px 3px 0 #000; }
.hf4 .mc-label { display:block; margin-bottom:6px; color:#f5e9d6; font-size:22px; line-height:1.1; }
.hf4 .mc-input {
  display:block; width:100%; min-height:50px; border-radius:0; outline:none;
  background:#160e08; color:#fff7e6; font:inherit; font-size:23px; line-height:1.15; padding:9px 12px;
  border:3px solid #000; box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622;
  caret-color:var(--accent); transition:box-shadow .12s;
}
.hf4 .mc-input.icon-l { padding-left:46px; }
.hf4 .mc-input.icon-r { padding-right:92px; }
.hf4 .mc-input::placeholder { color:#8f7763; }
.hf4 .mc-input:focus {
  outline:3px solid var(--accent); outline-offset:2px;
  box-shadow: inset 3px 3px 0 #0a0502, inset -3px -3px 0 #523622, 0 0 18px -2px var(--accent);
}
.hf4 .mc-field-icon { position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#b5997e; pointer-events:none; transition:color .12s; }
.hf4 .mc-field:focus-within .mc-field-icon { color:var(--accent); }
.hf4 .mc-mini {
  position:absolute; right:8px; top:50%; transform:translateY(-50%); cursor:pointer;
  font-family:'Press Start 2P', monospace; font-size:9px;
  color:#fff7e6; padding:7px 9px; border-radius:0;
  background:#694223; border:2px solid #000;
  text-shadow:1px 1px 0 #000;
  box-shadow: inset 2px 2px 0 #9e6b3e, inset -2px -2px 0 #3b220f;
  transition:background-color .1s;
}
.hf4 .mc-mini:hover { background:#c97a16; box-shadow: inset 2px 2px 0 #f6bd58, inset -2px -2px 0 #7a4408; }
.hf4 .mc-mini:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.hf4 .mc-btn {
  display:inline-flex; align-items:center; justify-content:center; gap:12px; cursor:pointer; width:100%;
  font-family:'Press Start 2P', monospace; font-size:12px; line-height:1.4;
  color:#fffaf0; text-align:center; padding:16px 22px; min-height:56px;
  border:3px solid #000; border-radius:0;
  background:#c97a16;
  box-shadow: inset 3px 3px 0 #f6bd58, inset -3px -3px 0 #7a4408;
  text-shadow:2px 2px 0 #4a2604;
  transition:background-color .1s;
}
.hf4 .mc-btn:hover:not(:disabled) {
  background:#de8c22;
  box-shadow: inset 3px 3px 0 #ffd278, inset -3px -3px 0 #7a4408;
}
.hf4 .mc-btn:focus-visible { outline:3px solid #fff; outline-offset:3px; }
.hf4 .mc-btn:disabled { cursor:not-allowed; color:#9e8d7f; text-shadow:none; background:#47392e; box-shadow: inset 3px 3px 0 #615043, inset -3px -3px 0 #2b211a; }
.hf4 .mc-alert { background:#2d0d0d; border:3px solid #d23232; color:#ff9a9a; padding:10px 14px; font-size:22px; line-height:1.15; text-align:center; }
.hf4 .mc-link { color:#f2c14e; text-decoration:underline; text-underline-offset:3px; background:none; border:0; cursor:pointer; font:inherit; padding:0; }
.hf4 .mc-link:hover { color:#fff; }
.hf4 .mc-link:focus-visible { outline:3px solid #fff; outline-offset:3px; }
@media (max-width:640px) { .hf4 { font-size:21px; } }
@media (prefers-reduced-motion: reduce) {
  .hf4 *, .hf4 *::before, .hf4 *::after { transition:none !important; animation:none !important; }
}
`;

export default function Login({ initialFlipped = false }: { initialFlipped?: boolean }) {
  const [searchParams] = useSearchParams();
  const [isFlipped, setIsFlipped] = useState(
    initialFlipped || searchParams.get('forgot') === 'true'
  );
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const [fontsReady, setFontsReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const markReady = () => active && setFontsReady(true);
    const fontApi = typeof document !== 'undefined' ? document.fonts : null;
    const loadFonts = fontApi
      ? Promise.all([fontApi.load("1em 'Press Start 2P'"), fontApi.load('1em VT323')])
      : Promise.resolve();
    const fallback = new Promise<void>((res) => setTimeout(res, 1200));
    Promise.race([loadFonts, fallback]).then(() => setTimeout(markReady, 80));
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await callGasApi<{
        access_token?: string;
        user?: { id: string; team_id: string; is_leader: boolean; status?: string; email?: string; name?: string };
        message?: string;
      }>('login', {
        email: form.email.trim(),
        password: form.password,
      });

      if (data?.access_token) {
        const token: string = data.access_token;
        localStorage.setItem('authToken', token);
        const u = data.user;
        localStorage.setItem(
          'user',
          JSON.stringify({
            ...(u || {}),
            email: u?.email || form.email.trim(),
            token,
            member_id: u?.id || '',
            team_id: u?.team_id || '',
            is_lead: u?.is_leader ? 1 : 0,
            player_status: u?.status || 'ACTIVE',
          })
        );
        navigate('/dashboard');
      } else {
        setError(data?.message || 'Login failed');
      }
    } catch (err) {
      setError(formatApiError(err, 'Invalid email or password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSent(false);
    const trimmed = resetEmail.trim();
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
    if (!trimmed) {
      setResetError('Email address is required.');
      return;
    }
    if (!emailRegex.test(trimmed)) {
      setResetError('Please enter a valid email address (e.g. steve@example.com).');
      return;
    }

    setResetLoading(true);
    try {
      await callGasApi('forgotPassword', {
        email: trimmed,
        appUrl: window.location.origin,
      });
      setResetSent(true);
    } catch (err) {
      setResetError(formatApiError(err, 'Unable to send reset instructions. Please try again.'));
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="hf4 relative isolate min-h-screen w-full overflow-x-clip overflow-y-hidden">
        <img
          src={ASSETS.loginBg}
          alt=""
          aria-hidden="true"
          className="fixed top-0 left-0 z-0 h-screen w-screen object-cover pointer-events-none select-none"
        />
        <Navbar />
        <style>{LOGIN_CSS}</style>

        <main className="relative z-10 mx-auto flex min-h-screen -mt-10 w-full max-w-lg flex-col items-center justify-center px-3 pb-10 pt-24 sm:px-6">
          <header className="flex w-full items-center justify-center gap-5 sm:gap-8">
            <div className="hidden sm:block">
              <McCube variant="grass" size={46} />
            </div>
            <div className="text-center">
              <h1 className="sr-only">ROBOMANIA 2K27 Leader Login</h1>
              <motion.div
                className="mx-auto w-full max-w-[250px] sm:max-w-[360px] -mb-15"
                initial={{ opacity: 0, y: -30 }}
                animate={fontsReady ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <motion.img
                  src={ASSETS.logo}
                  alt="ROBOMANIA 2K27"
                  className="mc-logo block h-auto w-full lg:mt-5 mb-15 lg:mb-10"
                />
              </motion.div>
            </div>
            <div className="hidden sm:block">
              <McCube variant="ore" size={46} reverse />
            </div>
          </header>

          <div className="w-full [perspective:1400px]">
            <motion.div
              className="relative w-full [transform-style:preserve-3d]"
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              {/* Front Face: Login */}
              <div
                className={`mc-shell w-full ${
                  isFlipped
                    ? 'absolute inset-0 pointer-events-none'
                    : 'relative pointer-events-auto'
                }`}
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div className="mc-grass" />
                <div className="p-5 sm:p-8">
                  <div className="mb-6 flex items-center justify-center gap-3">
                    <PixelAvatar size={34} />
                    <h2 className="px mc-title text-sm text-white sm:text-lg">Leader Login</h2>
                  </div>

                  <motion.form
                    onSubmit={handleLoginSubmit}
                    className="space-y-5"
                    variants={FORM_STAGGER}
                    initial="hidden"
                    animate={fontsReady ? 'show' : 'hidden'}
                  >
                    <motion.div className="mc-field" variants={FIELD_ITEM}>
                      <label htmlFor="email" className="mc-label">
                        Leader Email
                      </label>
                      <div className="relative">
                        <PixelSvg d={PIXEL_ICONS.mail} size={18} className="mc-field-icon" />
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={100}
                          value={form.email}
                          onChange={handleChange}
                          className="mc-input icon-l"
                          placeholder="steve@example.com"
                        />
                      </div>
                    </motion.div>

                    <motion.div className="mc-field" variants={FIELD_ITEM}>
                      <div className="flex items-center justify-between">
                        <label htmlFor="password" className="mc-label">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsFlipped(true);
                            setResetSent(false);
                            setResetError('');
                          }}
                          className="mc-link text-[19px] cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <PixelSvg d={PIXEL_ICONS.lock} size={18} className="mc-field-icon" />
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          value={form.password}
                          onChange={handleChange}
                          className="mc-input icon-l icon-r"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          className="mc-mini"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </motion.div>

                    <motion.div variants={FIELD_ITEM}>
                      <AnimatePresence>
                        {error && (
                          <motion.p
                            key="login-error"
                            role="alert"
                            className="mc-alert mb-5"
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3 }}
                          >
                            {error}
                          </motion.p>
                        )}
                      </AnimatePresence>

                      <motion.button
                        type="submit"
                        variants={BTN_VARIANTS}
                        initial={false}
                        whileHover={loading ? undefined : 'hover'}
                        whileTap={loading ? undefined : 'tap'}
                        disabled={loading}
                        className="mc-btn"
                      >
                        {loading ? (
                          <span className="inline-flex items-center" aria-label="Logging in">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                className="mx-0.5 inline-block h-2 w-2 bg-white"
                                animate={{ opacity: [1, 0.2, 1] }}
                                transition={{
                                  duration: 1,
                                  repeat: Infinity,
                                  delay: dot * 0.2,
                                }}
                              />
                            ))}
                          </span>
                        ) : (
                          <>
                            Login to Dashboard
                            <motion.span
                              className="inline-flex"
                              variants={{ rest: { x: 0 }, hover: { x: 4 } }}
                              transition={{ duration: 0.15 }}
                            >
                              <PixelSvg d={PIXEL_ICONS.arrowRight} size={14} />
                            </motion.span>
                          </>
                        )}
                      </motion.button>
                    </motion.div>

                    <motion.p className="text-center text-[21px] text-gray-400" variants={FIELD_ITEM}>
                      Not registered yet?{' '}
                      <a
                        href="/register"
                        className="mc-link"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/register');
                        }}
                      >
                        Register for a new team
                      </a>
                    </motion.p>
                  </motion.form>
                </div>
              </div>

              {/* Back Face: Forgot Password */}
              <div
                className={`mc-shell w-full ${
                  isFlipped
                    ? 'relative pointer-events-auto'
                    : 'absolute inset-0 pointer-events-none'
                }`}
                style={{
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div className="mc-grass" />
                <div className="p-5 sm:p-8">
                  <div className="mb-4 flex items-center justify-center gap-3">
                    <PixelSvg d={PIXEL_ICONS.lock} size={28} className="text-[#55FFFF]" />
                    <h2 className="px mc-title text-sm text-white sm:text-lg">Reset Password</h2>
                  </div>
                  <p className="mb-6 text-center text-[20px] text-gray-300 leading-snug">
                    Enter your leader email and we will dispatch password recovery instructions.
                  </p>

                  <form onSubmit={handleForgotSubmit} className="space-y-5">
                    <div className="mc-field">
                      <label htmlFor="reset-email" className="mc-label">
                        Leader Email
                      </label>
                      <div className="relative">
                        <PixelSvg d={PIXEL_ICONS.mail} size={18} className="mc-field-icon" />
                        <input
                          id="reset-email"
                          name="resetEmail"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={100}
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          className="mc-input icon-l"
                          placeholder="steve@example.com"
                        />
                      </div>
                    </div>

                    <AnimatePresence>
                      {resetError && (
                        <motion.p
                          key="reset-error"
                          role="alert"
                          className="mc-alert mb-2"
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                        >
                          {resetError}
                        </motion.p>
                      )}
                      {resetSent && (
                        <motion.div
                          key="reset-success"
                          role="status"
                          className="p-3 bg-[#133013] border-3 border-[#55FF55] text-[#9dfc9d] text-center text-[21px] leading-tight"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          Recovery instructions dispatched! Check your email inbox to reset your
                          password.
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="submit"
                      variants={BTN_VARIANTS}
                      initial={false}
                      whileHover={resetLoading ? undefined : 'hover'}
                      whileTap={resetLoading ? undefined : 'tap'}
                      disabled={resetLoading}
                      className="mc-btn"
                    >
                      {resetLoading ? (
                        <span className="inline-flex items-center" aria-label="Sending link">
                          {[0, 1, 2].map((dot) => (
                            <motion.span
                              key={dot}
                              className="mx-0.5 inline-block h-2 w-2 bg-white"
                              animate={{ opacity: [1, 0.2, 1] }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                delay: dot * 0.2,
                              }}
                            />
                          ))}
                        </span>
                      ) : (
                        <>
                          Send Recovery Link
                          <motion.span
                            className="inline-flex"
                            variants={{ rest: { x: 0 }, hover: { x: 4 } }}
                            transition={{ duration: 0.15 }}
                          >
                            <PixelSvg d={PIXEL_ICONS.arrowRight} size={14} />
                          </motion.span>
                        </>
                      )}
                    </motion.button>

                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsFlipped(false);
                          setResetError('');
                        }}
                        className="mc-link text-[20px] cursor-pointer inline-flex items-center gap-2"
                      >
                        ← Back to Login
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
