import { useState, useEffect } from 'react';
import { useValidation } from '../components/common/ValidationProvider';
import {
  Mail,
  Lock,
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  User,
  Eye,
  EyeOff,
  Terminal,
  Activity,
  AlertTriangle
} from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const { showError, hideError, clearAllErrors } = useValidation();
  const [view, setView] = useState('login'); // 'login', 'otp', 'forgot', 'reset', 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // OTP inputs state (6 digit array)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);

  useEffect(() => {
    if (email && validateEmail(email)) {
      const el = document.getElementById('login-email');
      if (el) hideError(el);
    }
  }, [email]);

  useEffect(() => {
    if (password && password.length >= 6) {
      const el = document.getElementById('login-password');
      if (el) hideError(el);
    }
  }, [password]);

  // Reset/Forgot Password States
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Register Form States
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [registerRole, setRegisterRole] = useState('ADMIN');
  const [registerStatus, setRegisterStatus] = useState('Active');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Status & Validation alerts
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Field validation errors
  const [emailErr, setEmailErr] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  // OTP Countdown timer for resend
  const [resendCooldown, setResendCooldown] = useState(0);

  // Mock Live Telemetry telemetry states for visual left panel
  const [telemetryLogs, setTelemetryLogs] = useState([
    'Initializing Solyug Node Sync...',
    'System status: SAFE [AES-256]',
    'Secure Admin connection loaded.'
  ]);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Telemetry loop animation
  useEffect(() => {
    const logs = [
      'Synchronizing smart cell matrix...',
      'Grid telemetry: 98.4% capacity',
      'System status: ONLINE',
      'Connection routing: SECURED via local cluster',
      'Telemetry audit check: OK',
      'Energy flow balancing: Active',
      'Listening for auth handshake...'
    ];
    const interval = setInterval(() => {
      const randomLog = logs[Math.floor(Math.random() * logs.length)];
      setTelemetryLogs(prev => [randomLog, prev[0], prev[1]].slice(0, 3));
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Remember me persistence logic on load
  useEffect(() => {
    const remembered = localStorage.getItem('rememberedEmail');
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, []);

  const validateEmail = (val) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val);
  };

  const handleEmailBlur = () => {
    if (email && !validateEmail(email)) {
      setEmailErr('Please enter a valid corporate email (e.g. admin@solyug.com).');
    } else {
      setEmailErr('');
    }
  };

  const handlePasswordBlur = () => {
    if (password && password.length < 6) {
      setPasswordErr('Password should be at least 6 characters long.');
    } else {
      setPasswordErr('');
    }
  };

  // Handle Credentials submission
  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setEmailErr('');
    setPasswordErr('');

    if (!email.trim()) {
      const el = document.getElementById('login-email');
      showError(el, 'Please fill out this field.');
      return;
    }
    if (!validateEmail(email)) {
      const el = document.getElementById('login-email');
      showError(el, 'Please enter a valid email address.');
      return;
    }
    if (!password) {
      const el = document.getElementById('login-password');
      showError(el, 'Please fill out this field.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login credentials invalid.');
      }

      setView('otp');
      setResendCooldown(60);
      setOtpDigits(['', '', '', '', '', '']);
      setInfoMessage(data.message || 'Verification token sent. Check your corporate mailbox.');

      // Remember me email persistence storage
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle individual OTP cell entries
  const handleOtpDigitChange = (index, value) => {
    const val = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = val;
    setOtpDigits(newDigits);

    // Auto-focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-cell-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
        const prevInput = document.getElementById(`otp-cell-${index - 1}`);
        if (prevInput) prevInput.focus();
      } else {
        const newDigits = [...otpDigits];
        newDigits[index] = '';
        setOtpDigits(newDigits);
      }
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasteData.length === 6) {
      const digits = pasteData.split('');
      setOtpDigits(digits);
      const lastInput = document.getElementById('otp-cell-5');
      if (lastInput) lastInput.focus();
    }
  };

  // Handle OTP code validation
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6 || isNaN(otpCode)) {
      setError('Please provide the full 6-digit validation code.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Verification token is invalid or has expired.');
      }

      localStorage.setItem('adminToken', data.token);
      onLoginSuccess(data.admin);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setInfoMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/admin/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not dispatch a new code.');
      }

      setResendCooldown(60);
      setOtpDigits(['', '', '', '', '', '']);
      setInfoMessage('A new verification code has been dispatched to your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!validateEmail(email)) {
      setEmailErr('Please enter a valid email.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed.');
      }

      setView('reset');
      setResetToken('');
      setInfoMessage(data.message || 'Password reset token dispatched to your email.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!resetToken.trim()) {
      setError('Please input the reset verification token.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Confirm password field must match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken.trim(), password: newPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not override password.');
      }

      setView('login');
      setInfoMessage('Password has been successfully reset. Please log in with your new password.');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (registerPassword !== registerConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(registerPassword)) {
      setError('Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, and one number.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
          confirmPassword: registerConfirmPassword,
          role: registerRole,
          status: registerStatus
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration request declined.');
      }

      setView('login');
      setInfoMessage(data.message || 'New admin credentials successfully registered.');
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterConfirmPassword('');
      setRegisterRole('ADMIN');
      setRegisterStatus('Active');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Check error message keyword matches for specific icon layouts (lockouts, deactivation)
  const isAccountLocked = error.toLowerCase().includes('lock') || error.toLowerCase().includes('attempt');
  const isAccountDeactivated = error.toLowerCase().includes('deactivat') || error.toLowerCase().includes('suspend');

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans relative overflow-hidden">
      
      {/* Light slate grid mesh pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60 pointer-events-none"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px] animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 rounded-full blur-[120px] animate-pulse delay-1000 pointer-events-none"></div>

      {/* Main Container Card in light mode */}
      <div className="max-w-4xl w-full bg-white/90 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-xl flex overflow-hidden min-h-[580px] z-10 relative">
        
        {/* LEFT PANEL: Light slate grid and system orb */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-10 flex-col justify-between relative border-r border-slate-200 overflow-hidden">
          {/* Subtle grid on left */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] opacity-30 pointer-events-none"></div>
          
          <div className="relative z-10 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2L2 7v6c0 5.5 4.5 10 10 10s10-4.5 10-10V7L12 2zm-1 14.5l-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7z" />
              </svg>
            </div>
            <span className="text-xs font-bold tracking-widest text-slate-600">SOLYUG ADMIN CONTROL GATE</span>
          </div>

          {/* Core Telemetry Orb Visuals */}
          <div className="relative my-8 py-4 flex flex-col items-center">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-blue-500/20 border-dashed animate-[spin_40s_linear_infinite]" />
              <div className="absolute w-36 h-36 rounded-full border-2 border-indigo-500/30 border-t-transparent animate-[spin_20s_linear_infinite]" />
              <div className="absolute w-24 h-24 rounded-full border border-emerald-500/45 border-b-transparent animate-[spin_10s_linear_infinite_reverse]" />
              <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-300 flex items-center justify-center shadow-md animate-pulse">
                <Activity className="text-blue-600" size={20} />
              </div>
            </div>

            {/* Orbital descriptions */}
            <div className="text-center mt-6 space-y-1">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Infrastructure Grid Secure</h3>
              <p className="text-[11px] text-slate-500">Node Sync: Safe / Auth Required</p>
            </div>
          </div>

          {/* Live mock terminal console logs */}
          <div className="bg-white/90 border border-slate-200 rounded-xl p-4 font-mono text-[10px] text-slate-600 space-y-2 shadow-sm">
            <div className="flex items-center gap-1.5 border-b border-slate-200 pb-1.5 text-slate-400">
              <Terminal size={12} />
              <span>LOG TELEMETRY</span>
            </div>
            <div className="space-y-1.5">
              {telemetryLogs.map((log, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-blue-600">&gt;</span>
                  <span className="truncate text-slate-500">{log}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Auth form details */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 flex flex-col justify-between bg-white">
          
          {/* Form Header */}
          <div className="flex flex-col items-center text-center mt-2 mb-6">
            <div className="w-12 h-12 bg-blue-50 border border-blue-200 text-blue-600 rounded-xl flex items-center justify-center shadow-sm mb-3">
              <ShieldCheck size={26} />
            </div>
            
            {view === 'login' && (
              <>
                <h2 className="text-lg font-bold tracking-tight text-slate-800">Welcome Back, Admin</h2>
                <p className="text-xs text-slate-500 mt-1">Authenticate to access the Infrastructure Panel</p>
              </>
            )}
            {view === 'otp' && (
              <>
                <h2 className="text-lg font-bold tracking-tight text-slate-800">Security Verification</h2>
                <p className="text-xs text-slate-500 mt-1">Enter your 2FA one-time verification token</p>
              </>
            )}
            {view === 'forgot' && (
              <>
                <h2 className="text-lg font-bold tracking-tight text-slate-800">Credential Recovery</h2>
                <p className="text-xs text-slate-500 mt-1">Generate a secure password override request</p>
              </>
            )}
            {view === 'reset' && (
              <>
                <h2 className="text-lg font-bold tracking-tight text-slate-800">Define Master Password</h2>
                <p className="text-xs text-slate-500 mt-1">Configure your new dashboard access token</p>
              </>
            )}
            {view === 'register' && (
              <>
                <h2 className="text-lg font-bold tracking-tight text-slate-800">Administrator Sign Up</h2>
                <p className="text-xs text-slate-500 mt-1">Create a new local authority user account</p>
              </>
            )}
          </div>

          {/* Form body, inputs & validations */}
          <div className="flex-1 flex flex-col justify-center">
            
            {/* Success notifications */}
            {infoMessage && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 shadow-xs animate-in fade-in slide-in-from-top-1 duration-200">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                <p className="leading-relaxed font-semibold">{infoMessage}</p>
              </div>
            )}

            {/* Security Alerts (Lockouts and Deactivation states) */}
            {error && (
              <div className={`mb-5 p-3.5 rounded-xl border text-xs shadow-xs flex gap-3 animate-in fade-in slide-in-from-top-1 duration-200 ${
                isAccountLocked || isAccountDeactivated
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}>
                <AlertTriangle size={16} className="shrink-0 text-rose-600" />
                <div className="space-y-0.5">
                  <span className="font-bold block uppercase tracking-wider text-[10px] text-rose-700">
                    {isAccountLocked ? 'Account Temporarily Blocked' : isAccountDeactivated ? 'Account Deactivated' : 'Authentication Error'}
                  </span>
                  <p className="leading-relaxed font-semibold">{error}</p>
                </div>
              </div>
            )}

            {/* View 1: LOGIN CREDENTIALS FORM */}
            {view === 'login' && (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4" noValidate>
                {/* Email address field */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Corporate Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={handleEmailBlur}
                      placeholder="admin@solyug.com"
                      className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800 text-sm transition-all placeholder-slate-400 focus:border-blue-400`}
                    />
                  </div>
                </div>

                {/* Password field */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Master Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setView('forgot');
                        setError('');
                        setInfoMessage('');
                        setEmailErr('');
                        setPasswordErr('');
                        clearAllErrors();
                      }}
                      className="text-[11px] text-blue-600 hover:text-blue-500 font-semibold focus:outline-none"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={handlePasswordBlur}
                      placeholder="••••••••••••"
                      className={`w-full pl-10 pr-10 py-2.5 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800 text-sm transition-all placeholder-slate-400 focus:border-blue-400`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordErr && (
                    <p className="text-[10px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertTriangle size={10} /> {passwordErr}
                    </p>
                  )}
                </div>

                {/* Remember Me Toggle */}
                <div className="pt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 focus:ring-offset-white w-4 h-4 cursor-pointer"
                    />
                    Remember my email
                  </label>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all focus:ring-2 focus:ring-blue-500/60"
                >
                  {loading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    <>
                      <span>Request Verification Code</span>
                      <ArrowLeft className="rotate-180" size={14} />
                    </>
                  )}
                </button>

                {/* Registration link */}
                <div className="text-center pt-3 border-t border-slate-100 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setView('register');
                      setError('');
                      setInfoMessage('');
                      setEmailErr('');
                      setPasswordErr('');
                    }}
                    className="text-[11px] text-slate-500 hover:text-slate-700 font-semibold transition-colors"
                  >
                    Register New Administrator
                  </button>
                </div>
              </form>
            )}

            {/* View 2: OTP DIGIT GRID FORM */}
            {view === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div className="text-center bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500">
                    A 6-digit verification code has been dispatched to:
                  </p>
                  <p className="text-xs font-bold text-blue-600 mt-1 select-all">{email}</p>
                </div>

                {/* Digit cells input grid */}
                <div className="space-y-2">
                  <label className="block text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">6-Digit Access Token</label>
                  <div className="flex justify-between items-center gap-2 max-w-[320px] mx-auto" onPaste={handleOtpPaste}>
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-cell-${idx}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-10 h-12 bg-white border border-slate-200 rounded-lg text-center text-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all font-mono"
                        required
                        autoFocus={idx === 0}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setView('login');
                      setError('');
                      setInfoMessage('');
                      setEmailErr('');
                      setPasswordErr('');
                    }}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                  >
                    <ArrowLeft size={13} /> Back to credentials
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendCooldown > 0 || loading}
                    className={`font-bold cursor-pointer ${
                      resendCooldown > 0
                        ? 'text-slate-400 cursor-not-allowed'
                        : 'text-blue-600 hover:text-blue-500'
                    }`}
                  >
                    {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP Code'}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all focus:ring-2 focus:ring-blue-500/60"
                >
                  {loading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    'Verify & Enter Dashboard'
                  )}
                </button>
              </form>
            )}

            {/* View 3: FORGOT PASSWORD */}
            {view === 'forgot' && (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <p className="text-xs text-slate-500 text-center leading-relaxed max-w-sm mx-auto">
                  Provide your registered corporate email, and we will send you a password reset verification token.
                </p>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Corporate Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={handleEmailBlur}
                      placeholder="admin@solyug.com"
                      className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm transition-all placeholder-slate-400 focus:border-blue-400 ${
                        emailErr ? 'border-rose-300 focus:ring-rose-200' : 'border-slate-200'
                      }`}
                      required
                    />
                  </div>
                  {emailErr && (
                    <p className="text-[10px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertTriangle size={10} /> {emailErr}
                    </p>
                  )}
                </div>

                <div className="flex text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setView('login');
                      setError('');
                      setInfoMessage('');
                      setEmailErr('');
                      setPasswordErr('');
                    }}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                  >
                    <ArrowLeft size={13} /> Back to Login
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all focus:ring-2 focus:ring-blue-500/60"
                >
                  {loading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    'Generate Reset Token'
                  )}
                </button>
              </form>
            )}

            {/* View 4: RESET PASSWORD */}
            {view === 'reset' && (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                {/* Reset token */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Reset Verification Token</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      type="text"
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="Enter token from email..."
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm transition-all placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                {/* New password */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm transition-all placeholder-slate-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm new password */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Confirm New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm transition-all placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <div className="flex text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setView('login');
                      setError('');
                      setInfoMessage('');
                      setEmailErr('');
                      setPasswordErr('');
                    }}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                  >
                    <ArrowLeft size={13} /> Back to Login
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all focus:ring-2 focus:ring-blue-500/60"
                >
                  {loading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    'Save New Password'
                  )}
                </button>
              </form>
            )}

            {/* View 5: REGISTER NEW ADMINISTRATOR */}
            {view === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                {/* Name */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 text-slate-400" size={15} />
                    <input
                      type="text"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      placeholder="Dhruv Mojila"
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Corporate Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 text-slate-400" size={15} />
                    <input
                      type="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="dhruv@solyug.com"
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Master Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 text-slate-400" size={15} />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-9 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm placeholder-slate-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showRegPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 text-slate-400" size={15} />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={registerConfirmPassword}
                      onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-9 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-slate-800 text-sm placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                {/* Role & status */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Account Role</label>
                    <select
                      value={registerRole}
                      onChange={(e) => setRegisterRole(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none text-xs text-slate-700 cursor-pointer"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status</label>
                    <select
                      value={registerStatus}
                      onChange={(e) => setRegisterStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none text-xs text-slate-700 cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="flex text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setView('login');
                      setError('');
                      setInfoMessage('');
                      setEmailErr('');
                      setPasswordErr('');
                    }}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                  >
                    <ArrowLeft size={13} /> Back to Login
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all focus:ring-2 focus:ring-blue-500/60"
                >
                  {loading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    'Register Account'
                  )}
                </button>
              </form>
            )}

          </div>

          {/* Footer note and disclaimers */}
          <div className="mt-6 border-t border-slate-100 pt-4 text-[10px] text-slate-400 space-y-2.5 select-none leading-normal">
            <div className="flex flex-col gap-1.5">
              <p className="text-slate-500">
                <strong>Don't have an admin account?</strong> Contact your Super Admin for access credentials.
              </p>
              <p className="flex items-center gap-1 text-slate-500 font-semibold">
                <ShieldCheck size={11} className="text-slate-400" /> Only authorized Admin and Super Admin roles can access this control gateway.
              </p>
            </div>
            
            <p className="text-slate-400 text-center font-mono">
              IP tracking and security telemetry audit logging are active.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
