import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API_BASE_URL = 'https://smart-sales-inventory.onrender.com';

const SLIDES = [
  {
    image: '/images/slide1.png',
    subtitle: 'Know your stock in real time, always.',
  },
  {
    image: '/images/slide2.png',
    subtitle: "Visualise what's selling and what's not.",
  },
  {
    image: '/images/slide3.png',
    subtitle: 'Your business data, protected 24/7.',
  },
];

// Password criteria rules
const PW_RULES = [
  { id: 'len',   label: 'At least 8 characters',          test: p => p.length >= 8 },
  { id: 'upper', label: 'One uppercase letter',            test: p => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter',            test: p => /[a-z]/.test(p) },
  { id: 'num',   label: 'One number',                      test: p => /[0-9]/.test(p) },
  { id: 'sym',   label: 'One special character (!@#$…)',   test: p => /[^A-Za-z0-9]/.test(p) },
];

const EyeOpen = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeClosed = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M21.805 10.023H21V10H12v4h5.651A6 6 0 1 1 12 6c1.516 0 2.898.569 3.943 1.5L18.768 4.674A9.953 9.953 0 0 0 12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10c0-.66-.068-1.305-.195-1.977z" fill="#FFC107"/>
    <path d="M3.153 7.346 6.44 9.755A6 6 0 0 1 12 6c1.516 0 2.898.569 3.943 1.5L18.768 4.674A9.953 9.953 0 0 0 12 2a9.954 9.954 0 0 0-8.847 5.346z" fill="#FF3D00"/>
    <path d="M12 22c2.583 0 4.93-.987 6.704-2.596l-3.095-2.619A5.97 5.97 0 0 1 12 18a6 6 0 0 1-5.638-3.97L3.098 16.54A9.952 9.952 0 0 0 12 22z" fill="#4CAF50"/>
    <path d="M21.805 10.023H21V10H12v4h5.651a6.02 6.02 0 0 1-2.042 2.785l3.094 2.619C18.476 19.095 22 16.5 22 12c0-.66-.068-1.305-.195-1.977z" fill="#1976D2"/>
  </svg>
);
const AppleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.37c1.29.07 2.18.73 2.94.75.98-.2 1.92-.89 3.01-.84 1.29.07 2.25.59 2.88 1.48-2.64 1.58-2.03 5.06.63 5.98-.48 1.37-1.13 2.73-1.46 3.54zm-5-17.54c.05 2.1-1.73 3.83-3.74 3.72-.16-2.08 1.74-3.83 3.74-3.72z" fill="#1a1333"/>
  </svg>
);

// Checkmark icon for password criteria
const Check = ({ done }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="7" cy="7" r="7" fill={done ? '#6c4fe0' : '#ede9ff'}/>
    {done && <path d="M4 7l2 2 4-4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>}
  </svg>
);

// ── Social row (defined outside App to avoid remount) ────────────────────────
const SocialRow = ({ label }) => (
  <>
    <div className="divider">
      <div className="divider-line" />
      <span className="divider-text">{label}</span>
      <div className="divider-line" />
    </div>
    <div className="social-row">
      <button type="button" className="social-btn" aria-label="Continue with Google">
        <GoogleIcon />
      </button>
      <button type="button" className="social-btn" aria-label="Continue with Apple">
        <AppleIcon />
      </button>
    </div>
  </>
);

// ── Password criteria panel (defined outside App to avoid remount) ────────────
const PasswordCriteria = ({ password }) => {
  const remaining = PW_RULES.filter(r => !r.test(password));
  if (remaining.length === 0) return null;
  return (
    <div style={{
      background: '#faf9ff',
      border: '1.5px solid #ede9ff',
      borderRadius: 10,
      padding: '10px 14px',
      marginBottom: 14,
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}>
      {PW_RULES.map(rule => {
        const done = rule.test(password);
        return (
          <div key={rule.id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: done ? 0.35 : 1,
            transition: 'opacity 0.25s',
          }}>
            <Check done={done} />
            <span style={{
              fontSize: 12,
              color: done ? '#6c4fe0' : '#7c6fa0',
              textDecoration: done ? 'line-through' : 'none',
              transition: 'all 0.25s',
            }}>
              {rule.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ── Password field (defined outside App to avoid remount) ─────────────────────
const PasswordField = ({ password, setPassword, showPassword, setShowPassword, setPwFocused, placeholder }) => (
  <div className="field-wrap">
    <input
      className="field-input has-eye"
      type={showPassword ? 'text' : 'password'}
      placeholder={placeholder}
      value={password}
      onChange={e => setPassword(e.target.value)}
      onFocus={() => setPwFocused(true)}
      onBlur={() => setPwFocused(false)}
      required
    />
    <button
      type="button"
      className="eye-btn"
      onClick={() => setShowPassword(v => !v)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
    >
      {showPassword ? <EyeClosed /> : <EyeOpen />}
    </button>
  </div>
);

export default function App() {
  const [view, setView]                 = useState('login');
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [phone, setPhone]               = useState('');
  const [name, setName]                 = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pwFocused, setPwFocused]       = useState(false);
  const [message, setMessage]           = useState('');
  const [isError, setIsError]           = useState(false);
  const [slide, setSlide]               = useState(0);
  const [fading, setFading]             = useState(false);
  const timerRef = useRef(null);

  // ── Carousel auto-advance ─────────────────────────────────────────────────
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setSlide(s => (s + 1) % SLIDES.length);
        setFading(false);
      }, 400);
    }, 3500);
    return () => clearInterval(timerRef.current);
  }, []);

  const switchView = (v) => {
    setView(v);
    setEmail(''); setPassword(''); setName(''); setPhone('');
    setMessage(''); setShowPassword(false); setPwFocused(false);
  };

  // ── API calls ─────────────────────────────────────────────────────────────
  const handleSignUp = async (e) => {
    e.preventDefault();
    setMessage(''); setIsError(false);
    try {
      await axios.post(`${API_BASE_URL}/users/sign_up`, { name, email, password, phone });
      setMessage('Account created! You can now log in.');
      setTimeout(() => switchView('login'), 2000);
    } catch (error) {
      setIsError(true);
      const errorDetail = error.response?.data?.detail;
      const errorMsg = typeof errorDetail === 'string'
        ? errorDetail
        : (Array.isArray(errorDetail) ? errorDetail[0]?.msg : null);
      setMessage(errorMsg || error.response?.data?.message || 'Sign up failed. Please try again.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage(''); setIsError(false);
    try {
      const loginData = new URLSearchParams();
      loginData.append('grant_type', 'password');
      loginData.append('username', email);
      loginData.append('password', password);
      const response = await axios.post(`${API_BASE_URL}/auth/login`, loginData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      setMessage('Login successful!');
      const token = response.data.access_token || response.data.token;
      if (token) localStorage.setItem('userToken', token);
    } catch (error) {
      setIsError(true);
      const errorDetail = error.response?.data?.detail;
      setMessage(typeof errorDetail === 'string' ? errorDetail : 'Login failed. Check your credentials.');
    }
  };

  const currentSlide = SLIDES[slide];

  // Only show criteria panel when password field is focused or has content (signup only)
  const showCriteria = view === 'signup' && (pwFocused || password.length > 0);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Outfit', sans-serif; background: #f3f0ff; min-height: 100vh; display: flex; align-items: center; justify-content: center; }

        .auth-page {
          font-family: 'Outfit', sans-serif;
          background: #f3f0ff;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }

        /* ── Mobile carousel banner (shown only on small screens) ── */
        .mobile-carousel {
          display: none;
          width: 100%;
          max-width: 460px;
          border-radius: 18px 18px 0 0;
          overflow: hidden;
          position: relative;
          height: 160px;
          flex-shrink: 0;
        }
        .mobile-slide-bg {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding: 0 24px 18px;
          transition: opacity 0.4s ease;
        }
        .mobile-slide-text p {
          font-size: 13px;
          color: rgba(255,255,255,0.92);
          font-weight: 400;
          text-align: center;
        }
        .mobile-dots {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 6px;
        }

        .auth-card {
          background: #fff;
          border-radius: 24px;
          overflow: hidden;
          display: flex;
          width: 100%;
          max-width: 880px;
          min-height: 520px;
          box-shadow: 0 4px 40px rgba(90,60,200,0.12);
          border: 1px solid #ede9ff;
        }

        /* ── Left panel ── */
        .auth-left {
          flex: 1;
          padding: 40px 40px 32px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
        }

        /* ── Toggle slider ── */
        .toggle-wrap {
          display: flex;
          background: #f3f0ff;
          border-radius: 50px;
          padding: 4px;
          width: fit-content;
          margin-bottom: 28px;
          position: relative;
        }
        .toggle-pill {
          position: absolute;
          top: 4px;
          left: 4px;
          height: calc(100% - 8px);
          width: calc(50% - 4px);
          background: #6c4fe0;
          border-radius: 50px;
          transition: transform 0.28s cubic-bezier(.4,0,.2,1);
        }
        .toggle-pill.right { transform: translateX(100%); }
        .toggle-btn {
          font-family: 'Outfit', sans-serif;
          position: relative;
          z-index: 1;
          padding: 8px 28px;
          border: none;
          background: transparent;
          font-size: 14px;
          font-weight: 600;
          border-radius: 50px;
          cursor: pointer;
          transition: color 0.22s;
          color: #9b8fc0;
          line-height: 1;
          white-space: nowrap;
        }
        .toggle-btn.active { color: #fff; }

        /* ── Form text ── */
        .form-title {
          font-size: 22px;
          font-weight: 700;
          color: #1a1333;
          margin-bottom: 20px;
          letter-spacing: -0.4px;
          text-align: left;
        }

        /* ── Fields ── */
        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          color: #6c4fe0;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          margin-bottom: 5px;
          text-align: left;
        }
        .field-wrap { position: relative; margin-bottom: 12px; }
        .field-input {
          font-family: 'Outfit', sans-serif;
          width: 100%;
          padding: 10px 14px;
          border: 1.5px solid #ede9ff;
          border-radius: 10px;
          font-size: 14px;
          color: #1a1333;
          background: #faf9ff;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          text-align: left;
        }
        .field-input:focus { border-color: #6c4fe0; background: #fff; }
        .field-input::placeholder { color: #c4bce0; }
        .field-input.has-eye { padding-right: 42px; }
        .eye-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #9b92b8;
          display: flex;
          align-items: center;
          padding: 0;
          transition: color 0.18s;
        }
        .eye-btn:hover { color: #6c4fe0; }

        /* ── Divider ── */
        .divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 4px 0 12px;
        }
        .divider-line { flex: 1; height: 1px; background: #ede9ff; }
        .divider-text { font-size: 12px; color: #c0b8d8; white-space: nowrap; }

        /* ── Social buttons — fixed-size squares, side by side, left-aligned ── */
        .social-row {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
          justify-content: flex-start;
        }
        .social-btn {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #ede9ff;
          border-radius: 12px;
          background: #faf9ff;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
          flex-shrink: 0;
        }
        .social-btn:hover { border-color: #6c4fe0; background: #f3f0ff; }

        /* ── Submit ── */
        .submit-btn {
          font-family: 'Outfit', sans-serif;
          width: 100%;
          padding: 12px;
          background: #6c4fe0;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 14px;
          letter-spacing: 0.1px;
        }
        .submit-btn:hover { background: #5a3dc8; }
        .submit-btn:active { background: #4a30b0; }

        /* ── Bottom text links ── */
        .bottom-links {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .text-link {
          font-family: 'Outfit', sans-serif;
          font-size: 13px;
          color: #9b92b8;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          text-decoration: none;
          transition: color 0.18s;
          font-weight: 400;
          user-select: none;
        }
        .text-link:hover  { color: #6c4fe0; }
        .text-link:active { color: #4a30b0; }
        .text-link.accent {
          color: #6c4fe0;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 3px;
          text-decoration-color: #c4b4f5;
        }
        .text-link.accent:hover  { color: #4a30b0; text-decoration-color: #6c4fe0; }
        .text-link.accent:active { color: #3620a0; }

        /* ── Alert ── */
        .alert {
          font-size: 13px;
          font-weight: 500;
          padding: 9px 13px;
          border-radius: 8px;
          margin-bottom: 14px;
          text-align: left;
        }
        .alert.success { background: #eafaf1; color: #1a7a40; }
        .alert.error   { background: #fff0f0; color: #c0392b; }

        /* ── Right panel / carousel ── */
        .auth-right {
          width: 320px;
          flex-shrink: 0;
          position: relative;
          overflow: hidden;
        }
        .slide-bg {
          position: absolute;
          inset: 0;
          transition: opacity 0.4s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .slide-graphic {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -58%);
        }
        .slide-content {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 0 24px 20px;
          text-align: center;
          color: #fff;
        }
        .slide-content p {
          font-size: 13px;
          font-weight: 400;
          opacity: 0.9;
        }
        .dots {
          position: absolute;
          bottom: 16px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 6px;
        }
        .dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: rgba(255,255,255,0.35);
          transition: background 0.3s, transform 0.3s;
          cursor: pointer;
        }
        .dot.active { background: #fff; transform: scale(1.25); }

        /* ── Responsive ── */
        @media (max-width: 640px) {
          .auth-right { display: none; }
          .auth-left { padding: 28px 24px; }
          .auth-card { border-radius: 0 0 24px 24px; }
          .mobile-carousel { display: flex; }
        }
      `}</style>

      <div className="auth-page">

        {/* Mobile-only carousel banner */}
        <div className="mobile-carousel">
          <div
            className="mobile-slide-bg"
            style={{
              backgroundImage: `url(${currentSlide.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: fading ? 0 : 1,
            }}
          >
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(30,10,80,0.25)' }} />
            <div className="mobile-slide-text" style={{ position: 'relative', zIndex: 1 }}>
              <p>{currentSlide.subtitle}</p>
            </div>
          </div>
          <div className="mobile-dots">
            {SLIDES.map((_, i) => (
              <div
                key={i}
                className={`dot${i === slide ? ' active' : ''}`}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </div>

        <div className="auth-card">

          {/* ── LEFT: Form ── */}
          <div className="auth-left">

            {/* Toggle slider */}
            <div className="toggle-wrap">
              <div className={`toggle-pill${view === 'signup' ? ' right' : ''}`} />
              <button
                className={`toggle-btn${view === 'login' ? ' active' : ''}`}
                onClick={() => switchView('login')}
              >
                Log in
              </button>
              <button
                className={`toggle-btn${view === 'signup' ? ' active' : ''}`}
                onClick={() => switchView('signup')}
              >
                Sign up
              </button>
            </div>

            {message && (
              <div className={`alert ${isError ? 'error' : 'success'}`}>{message}</div>
            )}

            {/* ── LOGIN ── */}
            {view === 'login' && (
              <form onSubmit={handleLogin}>
                <div className="form-title">Welcome back</div>

                <label className="field-label">Email address</label>
                <div className="field-wrap">
                  <input
                    className="field-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <label className="field-label">Password</label>
                <PasswordField
                  password={password}
                  setPassword={setPassword}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  setPwFocused={setPwFocused}
                  placeholder="••••••••"
                />

                <SocialRow label="or continue with" />

                <button type="submit" className="submit-btn">Log in</button>

                <div className="bottom-links">
                  <span
                    className="text-link"
                    role="button"
                    tabIndex={0}
                    onClick={() => { setIsError(false); setMessage('A reset link has been sent to your email.'); }}
                    onKeyDown={e => e.key === 'Enter' && setMessage('A reset link has been sent to your email.')}
                  >
                    Forgot password?
                  </span>
                  <span
                    className="text-link accent"
                    role="button"
                    tabIndex={0}
                    onClick={() => switchView('signup')}
                    onKeyDown={e => e.key === 'Enter' && switchView('signup')}
                  >
                    Create account
                  </span>
                </div>
              </form>
            )}

            {/* ── SIGN UP ── */}
            {view === 'signup' && (
              <form onSubmit={handleSignUp}>
                <div className="form-title">Create account</div>

                <label className="field-label">Full name</label>
                <div className="field-wrap">
                  <input
                    className="field-input"
                    type="text"
                    placeholder="Jane Doe"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>

                <label className="field-label">Phone number</label>
                <div className="field-wrap">
                  <input
                    className="field-input"
                    type="tel"
                    placeholder="+1 555 000 0000"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    required
                  />
                </div>

                <label className="field-label">Email address</label>
                <div className="field-wrap">
                  <input
                    className="field-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <label className="field-label">Password</label>
                <PasswordField
                  password={password}
                  setPassword={setPassword}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  setPwFocused={setPwFocused}
                  placeholder="Min. 8 characters"
                />

                {/* Live password criteria — only shown while typing, disappears when all met */}
                {showCriteria && <PasswordCriteria password={password} />}

                <SocialRow label="or sign up with" />

                <button type="submit" className="submit-btn">Create account</button>

                <div className="bottom-links">
                  <span style={{ fontSize: 13, color: '#c0b8d8' }}>Already have an account?</span>
                  <span
                    className="text-link accent"
                    role="button"
                    tabIndex={0}
                    onClick={() => switchView('login')}
                    onKeyDown={e => e.key === 'Enter' && switchView('login')}
                  >
                    Log in
                  </span>
                </div>
              </form>
            )}
          </div>

          {/* ── RIGHT: Carousel (desktop) ── */}
          <div className="auth-right">
            <div
              className="slide-bg"
              style={{
                backgroundImage: `url(${currentSlide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: fading ? 0 : 1,
              }}
            >
              {/* Dark overlay so caption stays readable over any photo */}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(30,10,80,0.28)' }} />
              <div className="slide-content">
                <p>{currentSlide.subtitle}</p>
              </div>
            </div>
            <div className="dots">
              {SLIDES.map((_, i) => (
                <div
                  key={i}
                  className={`dot${i === slide ? ' active' : ''}`}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}