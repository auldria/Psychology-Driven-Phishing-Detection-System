import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import ParticleBackground from "./ParticleBackground";

// --- Icons (Manual SVGs for compatibility) ---
const Icons = {
  Dashboard: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
  ),
  Shield: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
  ),
  Activity: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
  ),
  Book: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
  ),
  AlertCircle: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
  ),
  Code: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
  ),
  Settings: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
  ),
  User: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
  ),
  Zap: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
  ),
  Chart: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
  ),
  Analyze: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
  ),
  FileText: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
  ),
  AlertTriangle: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
  ),
  Database: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
  ),
  Upload: (props) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
  ),
};

// --- Safety Wrapper for Icons ---
const SafeIcon = ({ iconName, ...props }) => {
  const Icon = Icons[iconName];
  if (!Icon) {
    console.warn(`Icon "${iconName}" is missing! Using fallback.`);
    return <Icons.AlertCircle {...props} className="text-red-500" />;
  }
  return <Icon {...props} />;
};

// --- Simple Error Boundary Component ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error("PsyShield UI Crash:", error, errorInfo); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#020617] text-white p-10 text-center">
          <Icons.AlertTriangle size={64} className="text-red-500 mb-6" />
          <h1 className="text-2xl font-black mb-4">SYSTEM INTERFACE CRASH DETECTED</h1>
          <p className="text-slate-400 max-w-md mb-8">The AI engine encountered a critical rendering error. This has been logged for tactical review.</p>
          <button onClick={() => window.location.reload()} className="px-8 py-3 bg-blue-600 rounded-xl font-bold uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg glow-blue">REBOOT INTERFACE</button>
          <pre className="mt-10 p-4 bg-black/40 border border-white/5 rounded-lg text-[10px] font-mono text-red-400 overflow-auto max-w-full">
            {this.state.error?.toString()}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Components ---
const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div
    onClick={onClick}
    className={`flex items-center gap-4 p-3 mb-2 cursor-pointer transition-all rounded-xl animate-slide-in-3d ${active
      ? 'bg-blue-600/20 text-blue-400 border-l-4 border-blue-500 glow-blue hologram'
      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
      }`}
    style={{
      borderLeft: active ? '4px solid var(--accent-blue)' : '4px solid transparent',
      paddingLeft: active ? '12px' : '16px',
      transformStyle: 'preserve-3d',
      perspective: '1000px'
    }}
  >
    <div className={`${active ? 'glow-pulse animate-float' : ''}`}>
      {Icon ? <Icon /> : <Icons.AlertCircle className="text-red-500" />}
    </div>
    <span className={`text-xs tracking-wide ${active ? 'font-semibold' : 'font-medium'}`}>{label}</span>
  </div>
);

const Card = ({ title, children, className = "", glow = "" }) => (
  <div className={`glass-card p-6 flex flex-col gap-4 animate-slide-up shimmer ${className} ${glow}`}
    style={{
      transformStyle: 'preserve-3d',
      perspective: '1000px'
    }}>
    {title && (
      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-2">
        <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase animate-float">{title}</h3>
        <div className="w-2 h-2 rounded-full bg-white/10 glow-pulse"></div>
      </div>
    )}
    <div className="flex-1">{children}</div>
  </div>
);

const ProgressBar = ({ label, value, color = "var(--accent-blue)" }) => (
  <div className="w-full mb-4">
    <div className="flex justify-between mb-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
      <span className="text-[10px] font-mono text-slate-300">{value}%</span>
    </div>
    <div className="bg-white/5 rounded-full h-1.5 overflow-hidden relative">
      <div
        style={{
          width: `${value}%`,
          backgroundColor: color,
          boxShadow: `0 0 15px ${color}, inset 0 0 10px ${color}`,
          background: `linear-gradient(90deg, ${color}, ${color}88, ${color})`
        }}
        className="h-full rounded-full transition-all duration-1000 ease-out shimmer"
      ></div>
      <div
        className="absolute top-0 right-0 w-2 h-1.5 rounded-full glow-pulse"
        style={{
          backgroundColor: color,
          boxShadow: `0 0 10px ${color}`,
          right: `${100 - value}%`
        }}
      ></div>
    </div>
  </div>
);

// --- Main App ---
function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [inputText, setInputText] = useState('');
  const [subjectInput, setSubjectInput] = useState('');
  const [headerInput, setHeaderInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [headerResult, setHeaderResult] = useState(null);
  const [auth, setAuth] = useState(() => {
    try {
      const stored = localStorage.getItem('auth');
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      // Ensure the structure is { user: { ... } }
      return (parsed && typeof parsed === 'object' && parsed.user) ? parsed : null;
    } catch (e) {
      console.error("Corrupted auth state in localStorage:", e);
      localStorage.removeItem('auth');
      return null;
    }
  });
  const [loginForm, setLoginForm] = useState({ email: '', password: '', name: '' });
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    phishing: 0,
    legitimate: 0,
    highRiskToday: 0,
    lastUpdate: new Date().toLocaleTimeString()
  });

  const [systemTelemetry, setSystemTelemetry] = useState([]);
  const [recentThreats, setRecentThreats] = useState([]);
  const [riskDistribution, setRiskDistribution] = useState({ psychological: 45, technical: 35, behavioral: 20 });
  const [threatsOverTime, setThreatsOverTime] = useState({ months: [], email: [], url: [], sms: [] });
  const [triggerStats, setTriggerStats] = useState({ urgency: 88, suspicious_domain: 76, fear: 64, authority: 42 });
  const [geoThreats, setGeoThreats] = useState([]);
  const [userAwareness, setUserAwareness] = useState({
    awareness_score: 100,
    click_rate: "0%",
    suspicious_links_clicked: 0,
    behavior_profile: "Low Risk",
    risk_status: "SAFE",
    trainingModules: []
  });

  const [activeChallenge, setActiveChallenge] = useState(null);
  const [missionStep, setMissionStep] = useState(0);
  const [showMissionHub, setShowMissionHub] = useState(false);

  const tacticalMissions = {
    1: [
      { title: "Stage 1: Signal Detection", scenario: "Subject: [BANK] Secure your account now - Unusual login detected", question: "Identify the psychological vector in the subject line:", options: ["Authority Only", "Artificial Urgency", "Both Authority & Urgency"], correct: 2 },
      { title: "Stage 2: Technical Forensic", scenario: "Sender: security@alert-bank-verify.net", question: "Analyze the sender domain. Is it an official bank address?", options: ["Yes (bank-verify.net is official)", "No (lookalike domain)"], correct: 1 },
      { title: "Stage 3: Response Execution", scenario: "The email asks you to 'Confirm Identity' by entering your PIN.", question: "What is the correct operational protocol?", options: ["Input data to clear alert", "Flag as Phish & Block Sender"], correct: 1 }
    ],
    2: [
      { title: "Stage 1: Link Inspection", scenario: "URL: http://microsoft-office-update.com/login", question: "Is this a legitimate enterprise domain?", options: ["Yes (official update)", "No (spoofed/lookalike)"], correct: 1 },
      { title: "Stage 2: Behavior Analysis", scenario: "The site uses a 'VeriSign Verified' logo but the connection is HTTP.", question: "Is this behavior suspicious?", options: ["No (standard logo)", "Yes (insecure connection)"], correct: 1 },
      { title: "Stage 3: Neutralization", scenario: "A pop-up asks to 'Update Flash Player' for security.", question: "What is the safest tactical choice?", options: ["Update immediately", "Close browser & run system scan"], correct: 1 }
    ],
    3: [
      { title: "Stage 1: SMS Analysis", scenario: "SMS: 'Your card is blocked. Click bit.ly/bank-sec to unlock.'", question: "What is the primary red flag?", options: ["The short URL", "The urgency", "Both are flags"], correct: 2 },
      { title: "Stage 2: Verification", scenario: "The link leads to a professional-looking bank site.", question: "Should you proceed?", options: ["Yes, looks real", "No, stay on official app"], correct: 1 },
      { title: "Stage 3: Execution", scenario: "The site asks for 'Mother's Maiden Name'.", question: "Action?", options: ["Provide for security", "Report as Smishing"], correct: 1 }
    ],
    4: [
      { title: "Stage 1: Policy Review", scenario: "An employee reports a suspicious email after clicking.", question: "Protocol start?", options: ["Silence the report", "Quarantine the workstation"], correct: 1 },
      { title: "Stage 2: Protocol Hub", scenario: "Who must be notified first?", options: ["IT Security Team", "The CEO", "Human Resources"], correct: 0 },
      { title: "Stage 3: Matrix Update", scenario: "Log the threat into the global intelligence matrix?", options: ["Yes, for team safety", "No, keep it private"], correct: 0 }
    ],
    5: [
      { title: "Stage 1: Heuristic Detection", scenario: "Pattern: High count of unusual recipient domains in BCC.", question: "What does this heuristic suggest?", options: ["Internal Marketing", "Data Exfiltration Attempt", "Standard Newsletter"], correct: 1 },
      { title: "Stage 2: Traffic Audit", scenario: "Outbound traffic to IP 45.x.x.x with no DNS entry.", question: "Is this a known C2 pattern?", options: ["Yes, suspicious anonymous IP", "No, likely local caching"], correct: 0 },
      { title: "Stage 3: Final Isolation", scenario: "Identify the egress point.", question: "Action?", options: ["Throttle bandwidth", "Null-route the malicious IP"], correct: 1 }
    ],
    6: [
      { title: "Stage 1: Social Profiling", scenario: "Call: 'Hey, it's Steve from IT. We need your VPN token to fix your login.'", question: "What is the attack vector?", options: ["Social Engineering (Pretexting)", "Logical Exploit", "Service Denial"], correct: 0 },
      { title: "Stage 2: Trust Barrier", scenario: "'Steve' knows your employee ID and manager's name.", question: "Does this verify his identity?", options: ["Yes, he knows private info", "No, he could have found this on LinkedIn"], correct: 1 },
      { title: "Stage 3: Protocol Defense", scenario: "He pushes for the token 'before the network crashes'.", question: "Protocol response?", options: ["Give token to save network", "Refer him to the official ticketing system for ID verification"], correct: 1 }
    ]
  };

  const [adminStats, setAdminStats] = useState({
    precision: 0.96, recall: 0.94, f1_score: 0.95, accuracy: 0.97,
    total_trained: 14250, last_retrain: '2026-03-01'
  });

  const [scanHistory, setScanHistory] = useState([]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const endpoint = isRegistering ? 'register' : 'login';
      const response = await axios.post(`http://127.0.0.1:5000/${endpoint}`, loginForm);

      if (isRegistering) {
        alert("Registration successful! Please login.");
        setIsRegistering(false);
        return;
      }

      if (response.data.status === 'success') {
        const authData = response.data;
        setAuth(authData);
        localStorage.setItem('auth', JSON.stringify(authData));
        fetchScanHistory(authData.user.id);
        fetchStats();
      }
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    setAuth(null);
    localStorage.removeItem('auth');
    setScanHistory([]);
  };

  const fetchScanHistory = async (userId) => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/scans?user_id=${userId}`);
      const formatted = response.data.map(s => ({
        id: s.id,
        time: s.timestamp,
        subject: s.subject,
        body: s.body,
        type: s.type || s.content_type || 'EMAIL',
        category: (s.prediction || 'UNKNOWN').toUpperCase(),
        confidence: Math.round((s.confidence || 0) * 100) + '%',
        status: (s.risk_level === 'HIGH_RISK' || s.risk_level === 'SUSPICIOUS') ? 'Blocked' : 'Cleared',
        color: (s.prediction === 'Phishing' || s.prediction === 'Suspicious') ? 'RED' : 'BLUE',
        details: typeof s.details === 'string' ? JSON.parse(s.details) : s.details
      }));
      setScanHistory(formatted);
    } catch (error) {
      console.error("Failed to fetch history:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const [statsRes, distRes, threatsRes, triggerRes, geoRes] = await Promise.all([
        axios.get('http://127.0.0.1:5000/api/dashboard-stats'),
        axios.get('http://127.0.0.1:5000/api/risk-breakdown'),
        axios.get('http://127.0.0.1:5000/api/threats-over-time'),
        axios.get('http://127.0.0.1:5000/api/trigger-stats'),
        axios.get('http://127.0.0.1:5000/api/geographic-threats')
      ]);

      setStats({
        total: statsRes.data.total_analyzed,
        phishing: statsRes.data.phishing_detected,
        suspicious: statsRes.data.suspicious_flagged,
        legitimate: statsRes.data.legitimate_verified,
        trend: statsRes.data.trend,
        lastUpdate: statsRes.data.last_update_time
      });
      setRiskDistribution(distRes.data);
      setThreatsOverTime(threatsRes.data);
      setTriggerStats(triggerRes.data);
      setGeoThreats(geoRes.data);
    } catch (error) {
      console.error("Failed to fetch statistics:", error);
    }
  };

  const fetchRecentLogs = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/system-logs');
      setSystemTelemetry(response.data);
    } catch (error) {
      console.error("Failed to fetch system logs:", error);
    }
  };

  const fetchRecentThreats = async () => {
    try {
      // Fetch specifically for the dashboard table
      const response = await axios.get('http://127.0.0.1:5000/scans?limit=5');
      const formatted = response.data.map(s => {
        // Handle timestamp formatting (e.g., '2026-03-16 14:22:10')
        let timeDisplay = 'Today';
        if (s.timestamp) {
          const parts = s.timestamp.split(' ');
          if (parts.length > 1) {
            timeDisplay = parts[parts.length - 1]; // Use time part if available
          } else {
            timeDisplay = parts[0];
          }
        }

        return {
          type: s.content_type || 'EMAIL',
          risk_score: s.risk_intensity || 0,
          attack_pattern: s.attack_pattern || 'Standard Detection',
          time: timeDisplay,
          status: (s.verdict === 'Phishing' || s.verdict === 'Suspicious') ? 'BLOCKED' : 'CLEARED'
        };
      });
      setRecentThreats(formatted);
    } catch (error) {
      console.error("Failed to fetch recent threats:", error);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/admin/model-stats');
      setAdminStats(response.data);
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
    }
  };

  const fetchRiskDistribution = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/risk-distribution');
      setRiskDistribution(response.data);
    } catch (error) {
      console.error("Failed to fetch risk distribution:", error);
    }
  };

  // Trigger specific refreshes when views change
  useEffect(() => {
    if (activeView === 'Reports' && auth?.user?.id) {
      fetchScanHistory(auth.user.id);
    }
    if (activeView === 'dashboard') {
      fetchStats();
      fetchRecentThreats();
    }
  }, [activeView, auth?.user?.id]);

  const fetchUserAwareness = async (userId) => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/api/user-awareness/${userId}`);
      setUserAwareness(response.data);
    } catch (error) {
      console.error("Failed to fetch user awareness:", error);
    }
  };

  const handleCompleteTraining = async (moduleId) => {
    if (!auth?.user?.id) return;
    try {
      await axios.post(`http://127.0.0.1:5000/api/training/complete/${moduleId}`, { user_id: auth.user.id });
      fetchUserAwareness(auth.user.id);
    } catch (error) {
      console.error("Failed to complete training:", error);
    }
  };

  const handleSimulateClick = async () => {
    if (!auth?.user?.id) return;
    try {
      await axios.post('http://127.0.0.1:5000/api/awareness/report-click', { user_id: auth.user.id });
      fetchUserAwareness(auth.user.id);
      alert("Simulated Phishing Click Recorded! Awareness score decreased.");
    } catch (error) {
      console.error("Failed to simulate click:", error);
    }
  };

  // Effect to fetch history if already logged in
  useEffect(() => {
    fetchStats();
    fetchRecentLogs();
    fetchRecentThreats();
    fetchAdminStats();
    if (auth?.user?.id) {
      fetchScanHistory(auth.user.id);
      fetchUserAwareness(auth.user.id);
    }
  }, [auth?.user?.id]);

  const handleAnalyze = async (type = 'EMAIL') => {
    if (!inputText.trim() && type !== 'FILE') return;
    setIsAnalyzing(true);
    setResult(null);

    try {
      const payload = {
        type: type.toLowerCase(),
        subject: subjectInput,
        content: inputText,
        header: headerInput,
        user_id: auth?.user?.id
      };
      // Call the specialized MCA endpoint
      const response = await axios.post('http://127.0.0.1:5000/analyze', payload);
      setResult(response.data);

      // Force a re-fetch of all state
      setTimeout(() => {
        fetchStats();
        fetchRecentThreats();
        if (auth?.user?.id) fetchScanHistory(auth.user.id);
      }, 1000); // Increased timeout for SQLite disk sync

    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Error connecting to backend server.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExtractLinks = async () => {
    try {
      const response = await axios.post('http://127.0.0.1:5000/extract-links', { content: inputText });
      alert("Extracted Links:\n" + (response.data.links.join('\n') || "No links found"));
    } catch (error) { alert("Extraction failed"); }
  };

  const handleCheckHeader = async () => {
    try {
      const response = await axios.post('http://127.0.0.1:5000/check-header', { header: headerInput });
      setHeaderResult(response.data);
    } catch (error) {
      console.error("Header check failed:", error);
      setHeaderResult({ error: "Check Failed" });
    }
  };

  if (!auth) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-[#020617]" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#020617' }}>
        <ParticleBackground />

        {/* Header Section */}
        <div className="text-center mb-8 z-10" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            className="inline-flex items-center justify-center rounded-full border-2 border-blue-500/30 mb-6"
            style={{ width: '80px', height: '80px', margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', border: '2px solid rgba(59, 130, 246, 0.3)', boxShadow: '0 0 20px rgba(59, 130, 246, 0.2)' }}
          >
            <svg
              style={{ width: '32px', height: '32px', color: '#3b82f6' }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 uppercase" style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-0.05em', color: '#fff', marginBottom: '0.5rem' }}>
            PSY<span style={{ color: '#3b82f6' }}>SHIELD</span>
          </h1>
          <p className="text-[10px] font-bold text-slate-500 tracking-[0.4em] uppercase" style={{ fontSize: '10px', color: '#64748b', letterSpacing: '0.4em', fontWeight: '700' }}>
            INTELLIGENT PSYCHOLOGY-DRIVEN DETECTION
          </p>
        </div>

        {/* Form Card */}
        <div className="w-full max-w-[420px] z-10 p-1" style={{ width: '100%', maxWidth: '420px' }}>
          <form onSubmit={handleLogin} className="glass-card p-10 border-white/5 space-y-6" style={{ padding: '2.5rem', backgroundColor: 'rgba(15, 23, 42, 0.6)', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>

            {isRegistering && (
              <div className="space-y-2" style={{ marginBottom: '1.5rem' }}>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1" style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.1em', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>FULL NAME</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  className="w-full bg-[#0f172a]/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-mono"
                  style={{ width: '100%', backgroundColor: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '0.75rem 1rem', color: '#fff', fontSize: '14px' }}
                  value={loginForm.name}
                  onChange={e => setLoginForm({ ...loginForm, name: e.target.value })}
                  required={isRegistering}
                />
              </div>
            )}

            <div className="space-y-2" style={{ marginBottom: '1.5rem' }}>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1" style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.1em', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>EMAIL ADDRESS</label>
              <input
                type="email"
                placeholder="operator@phishintel.io"
                className="w-full bg-[#0f172a]/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-mono"
                style={{ width: '100%', backgroundColor: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '0.75rem 1rem', color: '#fff', fontSize: '14px' }}
                value={loginForm.email}
                onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2" style={{ marginBottom: '2rem', position: 'relative' }}>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1" style={{ fontSize: '10px', color: '#94a3b8', letterSpacing: '0.1em', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>PASSWORD</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  className="w-full bg-[#0f172a]/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-mono"
                  style={{ width: '100%', backgroundColor: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '0.75rem 1rem', paddingRight: '3rem', color: '#fff', fontSize: '14px' }}
                  value={loginForm.password}
                  onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                >
                  <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
            </div>

            {loginError && <p style={{ color: '#ef4444', textAlign: 'center', fontSize: '11px', fontWeight: '700', marginBottom: '1rem' }}>{loginError}</p>}

            <button
              type="submit"
              className="w-full py-4 bg-[#e2e8f0] hover:bg-white rounded-lg text-[#0f172a] text-[12px] font-bold uppercase tracking-widest transition-all"
              style={{ width: '100%', padding: '1.2rem', backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', letterSpacing: '0.15em', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            >
              {isRegistering ? "CREATE ACCOUNT" : "AUTHENTICATE SESSION"}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '11px', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
              >
                {isRegistering ? "ALREADY HAVE AN ACCOUNT? LOGIN" : "NEED AN ACCOUNT? REGISTER"}
              </button>
            </div>

            {/* Demo Credentials Section */}
            <div style={{ marginTop: '2.5rem' }}>
              <p className="text-[10px] font-bold text-slate-500 text-center uppercase tracking-widest mb-4" style={{ textAlign: 'center', color: '#475569', fontSize: '10px', fontWeight: '700', letterSpacing: '0.1em', marginBottom: '1rem' }}>DEMO CREDENTIALS</p>

              <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.4)', padding: '0.75rem 1rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', border: '1px solid rgba(255,255,255,0.02)' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600' }}>Admin</span>
                <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>admin@phishintel.io / admin123</span>
              </div>

              <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.4)', padding: '0.75rem 1rem', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.02)' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '600' }}>Operator</span>
                <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>op@phishintel.io / operator123</span>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div style={{ position: 'absolute', bottom: '2rem', textAlign: 'center', width: '100%', zIndex: 10 }}>
          <p style={{ color: '#334155', fontSize: '11px', fontWeight: '600', letterSpacing: '0.05em' }}>
            © 2026 PsyShield AI — Research Grade Portal v3.0
          </p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView stats={stats} recentLogs={recentThreats} riskDistribution={riskDistribution} threatsOverTime={threatsOverTime} />;
      case "analyze-threat":
        return <AnalyzeView
          inputText={inputText}
          setInputText={setInputText}
          subjectInput={subjectInput}
          setSubjectInput={setSubjectInput}
          headerInput={headerInput}
          setHeaderInput={setHeaderInput}
          handleAnalyze={handleAnalyze}
          handleExtractLinks={handleExtractLinks}
          handleCheckHeader={handleCheckHeader}
          isAnalyzing={isAnalyzing}
          result={result}
          setResult={setResult}
          headerResult={headerResult}
          setHeaderResult={setHeaderResult}
        />;
      case "Threat Overview":
        return <OverviewView stats={stats} />;
      case "User Awareness":
        return <UserAwarenessView
          userAwareness={userAwareness}
          setActiveChallenge={setActiveChallenge}
          setMissionStep={setMissionStep}
          setShowMissionHub={setShowMissionHub}
          handleCompleteTraining={(id) => {
            const mod = userAwareness.trainingModules?.find(m => m.id === id);
            if (mod?.s === 'Completed') return alert("Module already mastered.");
            setActiveChallenge(id);
            setMissionStep(0);
          }}
          handleSimulateClick={handleSimulateClick}
        />;
      case "Risk Analytics":
        return <AnalyticsView
          stats={stats}
          riskDistribution={riskDistribution}
          threatsOverTime={threatsOverTime}
          triggerStats={triggerStats}
          geoThreats={geoThreats}
        />;
      case "Model Insights":
        return <ModelInsightsView result={result} />;
      case "Reports":
        return <ReportsView
          scanHistory={scanHistory}
          setResult={setResult}
          setActiveView={setActiveView}
          auth={auth}
          fetchScanHistory={fetchScanHistory}
          setInputText={setInputText}
          setSubjectInput={setSubjectInput}
        />;
      case "Admin Panel":
        return <AdminView adminStats={adminStats} recentLogs={systemTelemetry} />;
      default:
        return <div className="p-10">Module under development...</div>;
    }
  };

  if (auth && !auth.user) {
    console.warn("Auth state present but missing user object. Resetting.");
    localStorage.removeItem('auth');
    setAuth(null);
    return null;
  }

  return (
    <ErrorBoundary>
      <div className="flex flex-row h-screen w-full overflow-hidden relative">
        <ParticleBackground />
        {/* Sidebar */}
        <div
          className="flex-shrink-0 flex flex-col"
          style={{
            width: 'var(--sidebar-width)',
            borderRight: '1px solid var(--card-border)',
            background: 'var(--bg-secondary)',
            padding: '1.5rem'
          }}
        >
          <div className="flex items-center gap-2 mb-8 animate-float" style={{ color: 'var(--accent-blue)' }}>
            <div className="animate-rotate-3d">
              <Icons.Shield />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800', tracking: 'tight', color: '#fff', textShadow: '0 0 20px rgba(59, 130, 246, 0.5)' }}>PSYSHIELD</h2>
          </div>

          <div className="flex-1 space-y-3 mt-6">
            {[
              { id: 'dashboard', label: 'DASHBOARD', icon: Icons.Dashboard },
              { id: 'analyze-threat', label: 'ANALYZE THREAT', icon: Icons.Shield },
              { id: 'Risk Analytics', label: 'RISK ANALYTICS', icon: Icons.Activity },
              { id: 'Reports', label: 'REPORTS', icon: Icons.Book },
              { id: 'User Awareness', label: 'USER AWARENESS', icon: Icons.AlertCircle },
              { id: 'Model Insights', label: 'MODEL INSIGHTS', icon: Icons.Code, role: 'admin' },
              { id: 'Admin Panel', label: 'ADMIN PANEL', icon: Icons.Settings, role: 'admin' }
            ].filter(item => !item.role || (auth?.user?.role === item.role)).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-full transition-all duration-300 group shadow-md
                ${activeView === item.id
                    ? 'bg-white text-blue-900 border-2 border-blue-500/20'
                    : 'bg-white/90 text-slate-600 hover:bg-white hover:scale-[1.02]'}`}
                style={{
                  perspective: '1000px',
                  transformStyle: 'preserve-3d'
                }}
              >
                <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${activeView === item.id ? 'text-blue-500' : 'text-slate-400'}`} />
                <span className="text-[12px] font-black tracking-tighter">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-auto border-t border-white/5 px-2 py-2">
            <div className="flex items-center gap-1.5">
              {/* Small user icon */}
              <div className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                style={{ background: 'linear-gradient(135deg,#1e40af,#0ea5e9)', boxShadow: '0 0 6px rgba(14,165,233,0.4)' }}>
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              {/* Name */}
              <p className="flex-1 text-[8px] font-black text-slate-400 truncate uppercase">{auth?.user?.name || 'ADMIN'}</p>
              {/* Compact 3D logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-2 py-0.5 rounded group transition-all duration-200 shrink-0"
                style={{
                  background: 'linear-gradient(135deg, rgba(239,68,68,0.3), rgba(185,28,28,0.2))',
                  border: '1px solid rgba(239,68,68,0.35)',
                  boxShadow: '0 0 8px rgba(239,68,68,0.2), inset 0 1px 0 rgba(255,150,150,0.1)',
                  color: '#fca5a5'
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 16px rgba(239,68,68,0.4), inset 0 1px 0 rgba(255,150,150,0.15)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 0 8px rgba(239,68,68,0.2), inset 0 1px 0 rgba(255,150,150,0.1)'}
              >
                <svg className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="text-[8px] font-black uppercase" style={{ textShadow: '0 0 6px rgba(252,165,165,0.6)' }}>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Top Header */}
          <header style={{
            padding: '1rem 2rem',
            background: 'linear-gradient(135deg, rgba(2, 6, 23, 0.95), rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.85))',
            borderBottom: '1px solid var(--card-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div className="shimmer" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}></div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h1 style={{ fontSize: '1.2rem', fontWeight: '700', letterSpacing: '0.1em', textShadow: '0 0 10px rgba(59, 130, 246, 0.3)' }}>PSYSHIELD INTELLIGENCE SYSTEM</h1>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Research-Grade Psychology-Driven Detection Platform</p>
            </div>
            <div className="flex gap-4 items-center" style={{ position: 'relative', zIndex: 1 }}>
              <span className="flex items-center gap-1 hologram" style={{ fontSize: '0.75rem', color: '#22c55e' }}>
                <span className="glow-pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 10px #22c55e' }}></span>
                All Systems Active
              </span>
              <div style={{ width: '1px', height: '20px', background: 'var(--card-border)' }}></div>
              <div className="animate-float">
                <Icons.User />
              </div>
            </div>
          </header>

          {/* Interactive Multi-Step Mission Modal */}
          <AnimatePresence>
            {activeChallenge && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6"
              >
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="w-full max-w-lg glass-card p-10 border-blue-500/30 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse"></div>

                  {/* Mission Progress Bar */}
                  <div className="flex gap-1 mb-8">
                    {[0, 1, 2].map(s => (
                      <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-500 ${missionStep > s ? 'bg-green-500' : missionStep === s ? 'bg-blue-500 animate-pulse' : 'bg-white/10'}`}></div>
                    ))}
                  </div>

                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">
                        {tacticalMissions[activeChallenge][missionStep].title}
                      </h3>
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Decision Matrix: Step {missionStep + 1} of 3</p>
                    </div>
                    <button onClick={() => { setActiveChallenge(null); setMissionStep(0); }} className="text-slate-500 hover:text-white transition-colors">
                      <Icons.AlertCircle size={20} />
                    </button>
                  </div>

                  <div className="p-6 bg-white/5 border border-white/5 rounded-2xl mb-8">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Operational Scenario:</span>
                    <p className="text-sm font-mono text-slate-200 italic">"{tacticalMissions[activeChallenge][missionStep].scenario}"</p>
                  </div>

                  <p className="text-xs font-bold text-white uppercase tracking-wider mb-6">{tacticalMissions[activeChallenge][missionStep].question}</p>

                  <div className="space-y-3">
                    {tacticalMissions[activeChallenge][missionStep].options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={async () => {
                          if (idx === tacticalMissions[activeChallenge][missionStep].correct) {
                            if (missionStep < 2) {
                              setMissionStep(missionStep + 1);
                            } else {
                              await handleCompleteTraining(activeChallenge);
                              alert("MISSION ACCOMPLISHED: All tactical objectives cleared!");
                              setActiveChallenge(null);
                              setMissionStep(0);
                            }
                          } else {
                            alert("TACTICAL ERROR: Objective compromised. Mission failed.");
                            setActiveChallenge(null);
                            setMissionStep(0);
                          }
                        }}
                        className="w-full p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-blue-600/20 hover:border-blue-500/50 text-left text-xs font-bold text-slate-400 hover:text-white transition-all group flex items-center gap-4"
                      >
                        <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-[10px] group-hover:bg-blue-500 group-hover:text-white transition-all">{String.fromCharCode(65 + idx)}</span>
                        {opt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mission Selection Hub Modal */}
          <AnimatePresence>
            {showMissionHub && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6"
              >
                <motion.div
                  initial={{ scale: 0.9, y: 30 }}
                  animate={{ scale: 1, y: 0 }}
                  className="w-full max-w-4xl glass-card p-10 border-blue-500/50 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] -mr-32 -mt-32"></div>

                  <div className="flex justify-between items-start mb-10">
                    <div>
                      <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 italic">TACTICAL MISSION DIRECTIVE</h3>
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Select Operation Scenario to Initiate Simulation</p>
                    </div>
                    <button onClick={() => setShowMissionHub(false)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-red-500/20 transition-all">
                      <Icons.X size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    {Object.keys(tacticalMissions).map((id) => {
                      const mod = userAwareness?.trainingModules?.find(m => m.id === parseInt(id));
                      const isDone = mod?.s === 'Completed';

                      return (
                        <button
                          key={id}
                          onClick={() => {
                            setShowMissionHub(false);
                            setActiveChallenge(parseInt(id));
                            setMissionStep(0);
                          }}
                          className={`p-6 rounded-2xl border transition-all text-left relative group overflow-hidden ${isDone ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 bg-white/[0.03] hover:border-blue-500/50 hover:bg-blue-600/10'}`}
                        >
                          <div className={`absolute top-0 left-0 w-1 h-full ${isDone ? 'bg-green-500' : 'bg-blue-500 opacity-0 group-hover:opacity-100'}`}></div>
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-4">OP-00{id}</span>
                          <h4 className="text-sm font-black text-white mb-2">{tacticalMissions[id][0].title.split(':')[0]}</h4>
                          <div className="flex justify-between items-center">
                            <span className={`text-[9px] font-bold uppercase ${isDone ? 'text-green-500' : 'text-blue-400'}`}>{isDone ? 'Neutralized' : 'Active Duty'}</span>
                            <Icons.ChevronRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* View Area */}
          <main className="flex-1 p-6 overflow-y-auto relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="h-full"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div >
    </ErrorBoundary >
  );
}

// --- Views ---

// --- Views ---

const DashboardView = ({ stats, recentLogs, riskDistribution, threatsOverTime }) => (
  <div className="flex flex-col gap-8 animate-slide-up">
    {/* 1. System Status Card & 2. Threat Summary Cards Layer */}
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
      <Card title="System Status Core" className="hologram border-blue-500/20">
        <div className="flex flex-col gap-4 h-full">
          <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5 animate-float" style={{ animationDelay: '0s' }}>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global Status</p>
              <p className="text-sm font-black text-green-500 uppercase tracking-tight">Active [PORT 5000]</p>
            </div>
            <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e] animate-pulse"></div>
          </div>
          <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5 animate-float" style={{ animationDelay: '0.1s' }}>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Database Sync</p>
              <p className="text-sm font-black text-blue-500 uppercase tracking-tight">PERSISTENT [phishnet.db]</p>
            </div>
            <Icons.Database className="text-blue-500" />
          </div>
          <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5 animate-float" style={{ animationDelay: '0.2s' }}>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Model Status</p>
              <p className="text-sm font-black text-blue-500 uppercase tracking-tight">Running Inference</p>
            </div>
            <Icons.Zap className="animate-pulse" />
          </div>
          <div className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5 animate-float" style={{ animationDelay: '0.4s' }}>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Last Update</p>
              <p className="text-sm font-black text-slate-300 uppercase tracking-tight">Today, {stats?.lastUpdate || 'Syncing...'}</p>
            </div>
            <Icons.Chart className="text-blue-500" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col justify-center hologram border-blue-500/10">
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mb-1">Total Analyzed</span>
          <span className="text-4xl font-black text-white animate-pulse">{(stats?.total || 0).toLocaleString()}</span>
        </Card>
        <Card className="flex flex-col justify-center glow-red hologram border-red-500/10">
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mb-1">Phishing Detected</span>
          <span className="text-4xl font-black text-red-500 animate-pulse">{(stats?.phishing || 0).toLocaleString()}</span>
        </Card>
        <Card className="flex flex-col justify-center glow-blue hologram border-blue-500/10">
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mb-1">Legitimate Verified</span>
          <span className="text-4xl font-black text-blue-500 animate-pulse">{(stats?.legitimate || 0).toLocaleString()}</span>
        </Card>
        <Card className="flex flex-col justify-center border-amber-500/30 hologram glow-amber">
          <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mb-1">Suspicious Detected</span>
          <span className="text-4xl font-black text-amber-500 animate-pulse">{(stats?.suspicious || 0).toLocaleString()}</span>
        </Card>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
      <Card title="Threat Trend Trajectory">
        <div className="flex gap-4 mb-4">
          {["Email", "URL", "SMS"].map(f => (
            <div className="flex items-center gap-1.5 min-w-[60px]">
              <svg width="24" height="6" className="overflow-visible">
                <line x1="0" y1="3" x2="24" y2="3"
                  stroke={f === 'Email' ? '#ef4444' : f === 'URL' ? '#3b82f6' : '#f59e0b'}
                  strokeWidth="3"
                  strokeDasharray={f === 'Email' ? '8 4' : f === 'SMS' ? '2 2' : 'none'}
                />
              </svg>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{f}</span>
            </div>
          ))}
        </div>
        <div className="h-[250px] w-full flex flex-col justify-end relative">
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <div className="w-full h-[1px] bg-white"></div>
            <div className="w-full h-[1px] bg-white"></div>
            <div className="w-full h-[1px] bg-white"></div>
            <div className="w-full h-[1px] bg-white"></div>
          </div>
          {/* Real Graph Area */}
          <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible border-b border-l border-white/10">
            <path
              d={`M0,${200 - (threatsOverTime?.email?.[0] || 0)} L100,${200 - (threatsOverTime?.email?.[1] || 0)} L200,${200 - (threatsOverTime?.email?.[2] || 0)} L300,${200 - (threatsOverTime?.email?.[3] || 0)} L400,${200 - (threatsOverTime?.email?.[4] || 0)} L500,${200 - (threatsOverTime?.email?.[5] || 0)}`}
              fill="none" stroke="#ef4444" strokeWidth="3" strokeDasharray="8 4" />
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, delay: 0.5 }}
              d={`M0,${200 - (threatsOverTime?.url?.[0] || 0)} L100,${200 - (threatsOverTime?.url?.[1] || 0)} L200,${200 - (threatsOverTime?.url?.[2] || 0)} L300,${200 - (threatsOverTime?.url?.[3] || 0)} L400,${200 - (threatsOverTime?.url?.[4] || 0)} L500,${200 - (threatsOverTime?.url?.[5] || 0)}`}
              fill="none" stroke="#3b82f6" strokeWidth="3" />
            <path
              d={`M0,${200 - (threatsOverTime?.sms?.[0] || 0)} L100,${200 - (threatsOverTime?.sms?.[1] || 0)} L200,${200 - (threatsOverTime?.sms?.[2] || 0)} L300,${200 - (threatsOverTime?.sms?.[3] || 0)} L400,${200 - (threatsOverTime?.sms?.[4] || 0)} L500,${200 - (threatsOverTime?.sms?.[5] || 0)}`}
              fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="2 2" />
          </svg>
          <div className="flex justify-between mt-4 text-[8px] font-mono text-slate-600 uppercase">
            {(threatsOverTime?.months?.length > 0 ? threatsOverTime.months : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]).map(m => <span key={m}>{m}</span>)}
          </div>
        </div>
      </Card>

      <Card title="Risk Distribution Vector">
        <div className="h-[200px] flex items-center justify-center">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 36 36" className="w-full h-full rotate-[-90deg]">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray={`${riskDistribution?.psychological || 0}, 100`} />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#3b82f6" strokeWidth="4" strokeDasharray={`${riskDistribution?.technical || 0}, 100`} strokeDashoffset={`-${riskDistribution?.psychological || 0}`} />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray={`${riskDistribution?.behavioral || 0}, 100`} strokeDashoffset={`-${(riskDistribution?.psychological || 0) + (riskDistribution?.technical || 0)}`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center rotate-[90deg]">
              <span className="text-2xl font-black text-white">{stats?.total ? Math.round(((stats?.phishing || 0) / (stats?.total || 1)) * 100) : 10}%</span>
              <span className="text-[8px] font-bold text-slate-500">PHISH</span>
            </div>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {[
            { l: 'Psychological', v: riskDistribution?.psychological || 23.4, c: 'text-red-500' },
            { l: 'Technical', v: riskDistribution?.technical || 65.2, c: 'text-blue-500' },
            { l: 'Behavioral', v: riskDistribution?.behavioral || 11.5, c: 'text-amber-500' }
          ].map(item => (
            <div key={item.l} className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="text-slate-400">{item.l}</span>
              <span className={`font-mono ${item.c}`}>{item.v}%</span>
            </div>
          ))}
        </div>
      </Card>
    </div>

    {/* 5. Recent Threats Table */}
    <Card title="Recent Threat Logs" className="p-0 overflow-hidden border-white/5">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-white/[0.02] border-b border-white/5">
            <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Type</th>
            <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Risk Score</th>
            <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Attack Pattern</th>
            <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Time</th>
            <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {recentLogs.map((log, i) => (
            <tr key={i} className="hover:bg-white/[0.01] transition-colors">
              <td className="p-4 text-[10px] font-black text-slate-300">{log.type}</td>
              <td className={`p-4 text-[12px] font-mono font-bold ${log.risk_score > 70 ? 'text-red-500' : 'text-blue-500'}`}>{log.risk_score}</td>
              <td className="p-4 text-[11px] font-medium text-slate-400 truncate max-w-[200px]">{log.attack_pattern}</td>
              <td className="p-4 text-[10px] font-mono text-slate-500">{log.time}</td>
              <td className="p-4 text-right">
                <span className={`text-[9px] font-black px-2 py-0.5 rounded border border-current ${log.status === 'BLOCKED' ? 'text-red-500 border-red-500/20 bg-red-500/10' : 'text-green-500 border-green-500/20 bg-green-500/10'}`}>
                  {log.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);


const AnalyzeView = ({
  inputText, setInputText,
  subjectInput, setSubjectInput,
  headerInput, setHeaderInput,
  handleAnalyze, handleExtractLinks, handleCheckHeader,
  isAnalyzing, result, setResult,
  headerResult, setHeaderResult
}) => {
  const [activeVector, setActiveVector] = useState('EMAIL');
  const isPhishing = result?.prediction === "Phishing";
  const isSuspicious = result?.prediction === "Suspicious";
  const confidence = result ? (result.confidence * 100).toFixed(1) : "--";
  const riskScore = result ? result.risk_score : 0;

  const vectors = [
    { id: 'EMAIL', label: 'Email', icon: <Icons.FileText size={14} /> },
    { id: 'URL', label: 'URL', icon: <Icons.Zap size={14} /> },
    { id: 'SMS', label: 'SMS', icon: <Icons.AlertTriangle size={14} /> },
    { id: 'FILE', label: 'File Upload', icon: <Icons.Zap size={14} /> },
  ];

  const handleVectorChange = (id) => {
    setActiveVector(id);
    setInputText('');
    setSubjectInput('');
    setHeaderInput('');
    setResult(null);
    setHeaderResult(null);
  };

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      {/* Input Section */}
      <Card title={`Threat Laboratory (${activeVector})`}>
        <div className="flex gap-3 mb-4">
          {vectors.map(vector => (
            <button
              key={vector.id}
              onClick={() => handleVectorChange(vector.id)}
              className={`glass-card flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 border ${activeVector === vector.id ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-slate-500 hover:bg-white/5'}`}
            >
              {vector.icon}
              {vector.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 mb-4">
          {activeVector === 'FILE' ? (
            <div className="w-full h-full min-h-[150px] flex flex-col items-center justify-center bg-black/40 border border-white/5 rounded-2xl p-6 transition-all group relative overflow-hidden">
              <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

              <div className="flex flex-col items-center gap-4 relative z-10 w-full max-w-sm">
                <div className="flex items-center justify-center gap-6 w-full">
                  <div className="flex flex-col items-center">
                    <Icons.Zap size={32} className="text-slate-700 group-hover:text-blue-500 mb-2 transition-colors duration-500" />
                    <div className="text-center">
                      <p className="text-[10px] font-black text-slate-400 group-hover:text-white uppercase tracking-[0.1em] transition-colors">
                        Drop suspicious file to sandbox
                      </p>
                      <p className="text-[8px] font-bold text-slate-600 uppercase tracking-[0.2em]">
                        .EXE, .ZIP, .DOCM SUPPORTED
                      </p>
                    </div>
                  </div>

                  <div className="h-12 w-[1px] bg-white/5 hidden sm:block"></div>

                  <label className="flex-1">
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setInputText(e.target.files[0]?.name || '')}
                    />
                    <div className="h-[52px] px-6 bg-white/5 border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-400 transition-all cursor-pointer flex items-center justify-center gap-2 group/btn shadow-lg">
                      <Icons.Upload size={14} className="group-hover/btn:animate-bounce" />
                      Browse Files
                    </div>
                  </label>
                </div>

                {!inputText ? (
                  <div className="w-full py-2 px-4 bg-black/20 border border-white/5 rounded-lg text-center">
                    <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest italic">
                      [ System Ready. Awaiting Binary Input ]
                    </span>
                  </div>
                ) : (
                  <div className="w-full py-2 px-4 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-center justify-center gap-3 animate-slide-up">
                    <Icons.FileText size={12} className="text-blue-400" />
                    <span className="text-[10px] font-mono text-blue-400 font-bold truncate max-w-[200px]">{inputText}</span>
                    <button
                      onClick={(e) => { e.preventDefault(); setInputText(''); }}
                      className="ml-2 text-[9px] font-black text-slate-500 hover:text-red-400 uppercase"
                    >
                      [ Remove ]
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {activeVector === 'EMAIL' && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Subject Line..."
                      value={subjectInput}
                      onChange={(e) => setSubjectInput(e.target.value)}
                      className="w-full bg-black/40 border border-white/5 rounded-xl p-4 text-sm text-slate-200 outline-none focus:border-blue-500/50 font-mono"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Email Header Data..."
                        value={headerInput}
                        onChange={(e) => setHeaderInput(e.target.value)}
                        className="flex-1 bg-black/40 border border-white/5 rounded-xl p-4 text-sm text-slate-200 outline-none focus:border-blue-500/50 font-mono h-[52px]"
                      />
                      <motion.button
                        onClick={handleCheckHeader}
                        whileHover={{ scale: 1.05, translateY: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="h-[52px] px-6 relative group overflow-hidden glass-cyber border-scan rounded-xl transition-all duration-300 animate-cyber-pulse"
                      >
                        <div className="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="flex items-center gap-3 relative z-10">
                          <Icons.Zap size={14} className="text-blue-400 animate-pulse" />
                          <span className="text-[10px] font-black tracking-[0.2em] text-blue-400 group-hover:text-white uppercase whitespace-nowrap">
                            Check Header
                          </span>
                        </div>
                        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50"></div>
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                      </motion.button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {headerResult && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -10, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 flex items-center justify-between gap-6">
                          <div className="flex items-center gap-8">
                            <div className="flex items-center gap-2">
                              <Icons.Shield size={12} className={headerResult.spf === 'PASS' ? 'text-green-500' : 'text-red-500'} />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">SPF</span>
                              <span className={`text-[10px] font-bold ${headerResult.spf === 'PASS' ? 'text-green-500' : 'text-red-500'}`}>{headerResult.spf}</span>
                            </div>
                            <div className="flex items-center gap-2 border-l border-white/5 pl-8">
                              <Icons.Code size={12} className={headerResult.dkim === 'PASS' ? 'text-green-500' : 'text-red-500'} />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">DKIM</span>
                              <span className={`text-[10px] font-bold ${headerResult.dkim === 'PASS' ? 'text-green-500' : 'text-red-500'}`}>{headerResult.dkim}</span>
                            </div>
                            <div className="flex items-center gap-2 border-l border-white/5 pl-8">
                              <Icons.Zap size={12} className={headerResult.suspicious_domain === 'CLEARED' ? 'text-green-500' : 'text-red-500'} />
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">DOMAIN</span>
                              <span className={`text-[10px] font-bold ${headerResult.suspicious_domain === 'CLEARED' ? 'text-green-500' : 'text-red-500'}`}>{headerResult.suspicious_domain}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => setHeaderResult(null)}
                            className="text-[9px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors"
                          >
                            [ DISMISS ]
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
              <div className="relative">
                <textarea
                  placeholder={activeVector === 'URL' ? "Paste suspicious URL here..." : "Paste message content here..."}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-2xl p-6 text-sm text-slate-200 resize-none outline-none focus:border-blue-500/50 transition-all font-mono min-h-[150px]"
                />
                <button
                  onClick={handleExtractLinks}
                  className="absolute bottom-4 right-4 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[9px] font-bold text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  EXTRACT LINKS
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 pt-2">
          <button
            onClick={() => handleAnalyze(activeVector)}
            disabled={isAnalyzing || (!inputText.trim() && activeVector !== 'FILE')}
            className={`w-full max-w-lg py-4 rounded-xl font-black uppercase text-sm transition-all flex items-center justify-center gap-3 active:scale-[0.98]`}
            style={
              isAnalyzing || (!inputText.trim() && activeVector !== 'FILE')
                ? { letterSpacing: '0.15em', background: 'rgba(30,41,59,0.4)', color: '#475569', border: '1px solid rgba(255,255,255,0.05)', cursor: 'not-allowed' }
                : {
                  letterSpacing: '0.15em',
                  background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                  boxShadow: '0 4px 20px rgba(37,99,235,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
                  border: '1px solid rgba(147,210,255,0.3)',
                  color: '#ffffff',
                  cursor: 'pointer'
                }
            }
          >
            {isAnalyzing ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                SCANNING CORE...
              </>
            ) : (
              <>⚡ EXECUTE {activeVector} INTELLIGENCE SCAN</>
            )}
          </button>
          <button
            className="px-8 py-2 rounded-xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-white/5 hover:text-white transition-all"
            onClick={() => { setInputText(''); setSubjectInput(''); setHeaderInput(''); }}
          >
            ↺ Reset Sensor
          </button>
        </div>
      </Card>

      {/* Output Section */}
      {result ? (
        <div className="flex flex-col gap-8">
          {/* Row 1: Unified Threat Profile */}
          <div className="grid grid-cols-2 gap-8">
            <Card title="Threat Classification Results" className={isPhishing ? "glow-red h-full" : isSuspicious ? "glow-amber h-full" : "glow-blue h-full"}>
              <div className="space-y-8 py-2">
                <div className="text-center border-b border-white/5 pb-6">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] block mb-2">Final System Verdict</span>
                  <p className={`text-4xl font-black tracking-tight ${isPhishing ? 'text-red-500' : isSuspicious ? 'text-amber-500' : 'text-green-500'}`}>
                    {result.verdict || (result.prediction ? result.prediction.toUpperCase() : 'UNKNOWN')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-8 px-2">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Risk Intensity</span>
                    <span className={`text-xl font-bold font-mono ${isPhishing ? 'text-red-400' : 'text-blue-400'}`}>{riskScore}%</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Core Confidence</span>
                    <span className="text-xl font-bold font-mono text-white">{confidence}%</span>
                  </div>
                </div>

                <div className="space-y-2 px-2">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Detected Attack Pattern</span>
                  <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
                    <span className="text-sm font-bold text-blue-400 font-mono italic">"{result.attack_pattern}"</span>
                  </div>
                </div>

                <div className={`p-4 rounded-xl text-center shadow-inner ${isPhishing ? 'bg-red-500/10 border border-red-500/20' : isSuspicious ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-green-500/10 border border-green-500/20'}`}>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">AI Mitigation Strategy</span>
                  <span className={`text-lg font-black uppercase tracking-tight ${isPhishing ? 'text-red-500' : isSuspicious ? 'text-amber-500' : 'text-green-500'}`}>
                    {isPhishing ? 'IMMEDIATE QUARANTINE' : isSuspicious ? 'SECURITY AUDIT REQUIRED' : 'LEGITIMATE - SAFE TO PROCEED'}
                  </span>
                </div>
              </div>
            </Card>

            <Card title={isPhishing || isSuspicious ? "Attacker Persona Profile" : "Communication Baseline Profile"} className="glow-blue h-full">
              <div className="flex items-center gap-4 mb-6">
                <div className={`p-4 bg-white/5 border border-white/10 rounded-2xl ${!isPhishing && !isSuspicious ? 'text-green-400' : 'text-blue-400'}`}>
                  {isPhishing || isSuspicious ? <Icons.Zap size={24} /> : <Icons.Shield size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight leading-none mb-1">
                    {result.persona_profile?.name || (isPhishing || isSuspicious ? "Standard Operative" : "Trusted Communicator")}
                  </h3>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                    {isPhishing || isSuspicious ? (result.persona_profile?.threat_actor_type || "Behavioral Signal") : "Verified Sender Profile"}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] block">
                  {isPhishing || isSuspicious ? "Core Behavioral Tactics" : "Communication Characteristics"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(result.persona_profile?.tactics || (isPhishing || isSuspicious ? ["Linguistic Pattern Matching"] : ["Standard Protocol"])).map((tactic, idx) => (
                    <span key={idx} className={`px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[10px] font-mono font-bold uppercase ${!isPhishing && !isSuspicious ? 'text-green-400' : 'text-blue-400'}`}>
                      {tactic}
                    </span>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-[10px] text-slate-500 italic leading-relaxed">
                    {isPhishing || isSuspicious
                      ? "This persona utilizes specific psychological vulnerabilities to bypass standard security filters and manipulate user perception."
                      : "This profile represents standard, non-malicious communication patterns with no detected psychological manipulation tactics."}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Row 2: Analysis Breakdown & Radar */}
          <div className="grid grid-cols-2 gap-8">
            <Card title="Explainable AI Breakdown" className="h-full">
              <span className="text-[9px] font-bold text-slate-400 tracking-widest uppercase block mb-6">Hybrid Feature Contribution</span>
              <div className="space-y-6">
                {[
                  { l: 'Psychological Matrix', v: result.scores?.psychological || 0, c: 'text-red-500' },
                  { l: 'Technical Indicators', v: result.scores?.technical_url || 0, c: 'text-blue-500' },
                  { l: 'Behavioral Patterns', v: result.scores?.ml_probability || 0, c: 'text-amber-500' }
                ].map(item => (
                  <div key={item.l} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-slate-500">{item.l}</span>
                      <span className={item.c}>{(item.v * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ${item.c.replace('text', 'bg')}`} style={{ width: `${item.v * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Intelligence Radar" className="flex flex-col items-center justify-center p-14 h-full min-h-[350px]">
              <div className="relative w-full aspect-square max-w-[280px]">
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                  <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                  <circle cx="50" cy="50" r="15" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                  <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                  <line x1="5" y1="50" x2="95" y2="50" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />

                  {/* Result Polygon */}
                  <path
                    d={`M 50 ${50 - (result.scores?.psychological || 0) * 40} L ${50 + (result.scores?.technical_url || 0) * 40} 50 L 50 ${50 + (result.scores?.ml_probability || 0) * 40} L ${50 - ((result.scores?.psychological || 0) + (result.scores?.technical_url || 0)) / 2 * 40} 50 Z`}
                    fill={isPhishing ? "rgba(239, 68, 68, 0.2)" : isSuspicious ? "rgba(245, 158, 11, 0.2)" : "rgba(59, 130, 246, 0.2)"}
                    stroke={isPhishing ? "#ef4444" : isSuspicious ? "#f59e0b" : "#3b82f6"}
                    strokeWidth="2"
                  />
                </svg>
                <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)' }} className="text-[9px] font-black text-slate-500 uppercase whitespace-nowrap">PSYCHOLOGY</div>
                <div style={{ position: 'absolute', top: '50%', right: '-35px', transform: 'translateY(-50%) rotate(90deg)' }} className="text-[9px] font-black text-slate-500 uppercase whitespace-nowrap">TECHNICAL</div>
                <div style={{ position: 'absolute', bottom: '-15px', left: '50%', transform: 'translateX(-50%)' }} className="text-[9px] font-black text-slate-500 uppercase whitespace-nowrap">BEHAVIORAL</div>
                <div style={{ position: 'absolute', top: '50%', left: '-35px', transform: 'translateY(-50%) rotate(-90deg)' }} className="text-[9px] font-black text-slate-500 uppercase whitespace-nowrap">CONSISTENCY</div>
              </div>
            </Card>
          </div>

          {/* Row 3: Decision Reasoning */}
          <div className="w-full">
            <Card title="Decision Reasoning">
              <div className="space-y-4">
                <div className="text-xs text-slate-400 leading-relaxed font-mono space-y-3">
                  <p>
                    <span className="text-blue-400 font-bold uppercase tracking-wider block mb-1">Structural Analysis:</span>
                    The engine detected a <span className="text-white font-bold">{result.risk_level}</span> signature.
                    The primary tactic identified is <span className="text-blue-400 font-bold">"{result.attack_pattern}"</span>.
                  </p>

                  {result.psychological_analysis && Object.values(result.psychological_analysis || {}).some(v => v > 0) && (
                    <p>
                      <span className="text-red-500 font-bold uppercase tracking-wider block mb-1">Psychological Indicators:</span>
                      Significant linguistic markers for {Object.entries(result.psychological_analysis || {})
                        .filter(([_, v]) => v > 0)
                        .map(([k]) => k.toUpperCase())
                        .join(', ')} were identified, suggesting an attempt to manipulate user behavior through emotional pressure.
                    </p>
                  )}

                  {result.scores?.technical_url > 0.3 && (
                    <p>
                      <span className="text-amber-500 font-bold uppercase tracking-wider block mb-1">Infrastructure Risk:</span>
                      High-risk technical indicators including suspicious URL structures or domain masking were detected with a technical score of {(result.scores.technical_url * 100).toFixed(0)}%.
                    </p>
                  )}
                </div>


                <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-lg">
                  <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest text-center">Engine Status: Reasoning Verified</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="p-20 text-center glass-card border-dashed border-white/10 opacity-50">
          <p className="text-slate-500 font-bold tracking-widest uppercase">Result Engine Standby. Awaiting Input...</p>
        </div>
      )}
    </div>
  );
};


const OverviewView = ({ stats }) => (
  <div className="flex flex-col gap-8 animate-slide-up">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">SYSTEM OVERVIEW</h2>
        <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Global node status & engine architecture</p>
      </div>
      <div className="flex gap-4">
        <div className="glass-card px-4 py-2 border-blue-500/20">
          <span className="text-[10px] font-bold text-blue-500 tracking-widest uppercase">UPTIME: 142D 22H</span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-4 gap-6">
      {[
        { l: 'TOTAL ANALYZED', v: stats?.total?.toLocaleString() || '0', c: 'var(--accent-blue)', s: '+12%' },
        { l: 'THREATS NEUTRALIZED', v: stats?.phishing?.toLocaleString() || '0', c: 'var(--accent-red)', s: '+8%' },
        { l: 'MODEL CONFIDENCE', v: '98.4%', c: 'var(--accent-blue)', s: '+0.2%' },
        { l: 'ACTIVE NODES', v: '64/64', c: '#22c55e', s: 'STABLE' }
      ].map(item => (
        <Card key={item.l} className="p-4 border-none bg-white/[0.02]">
          <span className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">{item.l}</span>
          <div className="flex items-end justify-between mt-2">
            <span className="text-2xl font-black text-white">{item.v}</span>
            <span className="text-[10px] font-bold mb-1" style={{ color: item.c === '#22c55e' ? '#22c55e' : item.c }}>{item.s}</span>
          </div>
        </Card>
      ))}
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
      <Card title="Neural Architecture Distribution">
        <div className="h-[300px] flex items-center justify-center relative">
          {/* Abstract Architecture Map */}
          <svg viewBox="0 0 400 200" className="w-full h-full opacity-60">
            <rect x="50" y="50" width="80" height="40" rx="8" fill="none" stroke="var(--accent-blue)" strokeWidth="1" strokeDasharray="4" />
            <rect x="50" y="110" width="80" height="40" rx="8" fill="none" stroke="var(--accent-blue)" strokeWidth="1" strokeDasharray="4" />
            <rect x="180" y="80" width="100" height="50" rx="12" fill="none" stroke="var(--accent-red)" strokeWidth="2" className="glow-pulse" />
            <rect x="320" y="80" width="40" height="40" rx="20" fill="none" stroke="var(--accent-blue)" strokeWidth="1" />
            <path d="M130,70 L180,105 M130,130 L180,105 M280,105 L320,100" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
          </svg>
          <div className="absolute inset-x-8 bottom-8 grid grid-cols-3 gap-8">
            <div className="text-center">
              <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Feature Extraction</p>
              <div className="h-1 bg-blue-500/20 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[80%]"></div></div>
            </div>
            <div className="text-center">
              <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">XAI Inference</p>
              <div className="h-1 bg-red-500/20 rounded-full overflow-hidden"><div className="h-full bg-red-500 w-[95%]"></div></div>
            </div>
            <div className="text-center">
              <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Consensus Voting</p>
              <div className="h-1 bg-blue-500/20 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[60%]"></div></div>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Top Target Entities">
        <div className="space-y-4">
          {[
            { n: 'Financial Sector', p: 88, c: 'var(--accent-red)' },
            { n: 'Gov Services', p: 64, c: 'var(--accent-red)' },
            { n: 'Social Media', p: 42, c: 'var(--accent-blue)' },
            { n: 'Internal HR', p: 15, c: 'var(--accent-blue)' }
          ].map(item => (
            <div key={item.n}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.n}</span>
                <span className="text-[10px] font-mono text-slate-500">{item.p}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full transition-all duration-1000" style={{ width: `${item.p}%`, backgroundColor: item.c }}></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

const AnalyticsView = ({ stats, riskDistribution, threatsOverTime, triggerStats, geoThreats }) => (
  <div className="flex flex-col gap-8 animate-slide-up">
    {/* Page Header */}
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">RISK ANALYTICS</h2>
        <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Statistical correlation & vector analysis</p>
      </div>
      <button
        onClick={() => alert("Generating CSV Export based on session data...")}
        className="glass-card px-4 py-2 border-white/10 text-[10px] font-bold uppercase tracking-widest hover:bg-white/5"
      >Export Dataset</button>
    </div>

    {/* Section 1: Threats Over Time & Threat Vector Split */}
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
      <Card title="Threats Over Time">
        <div className="flex gap-4 mb-4">
          {["Email", "URL", "SMS"].map(f => (
            <div className="flex items-center gap-1.5 min-w-[60px]">
              <svg width="24" height="6" className="overflow-visible">
                <line x1="0" y1="3" x2="24" y2="3"
                  stroke={f === 'Email' ? '#ef4444' : f === 'URL' ? '#3b82f6' : '#f59e0b'}
                  strokeWidth="3"
                  strokeDasharray={f === 'Email' ? '8 4' : f === 'SMS' ? '2 2' : 'none'}
                />
              </svg>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{f}</span>
            </div>
          ))}
        </div>
        <div className="h-[250px] w-full flex flex-col justify-end relative">
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <div className="w-full h-[1px] bg-white"></div>
            <div className="w-full h-[1px] bg-white"></div>
            <div className="w-full h-[1px] bg-white"></div>
            <div className="w-full h-[1px] bg-white"></div>
          </div>
          {/* Real Graph Area */}
          <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible border-b border-l border-white/10">
            <path
              d={`M0,${200 - (threatsOverTime?.email?.[0] || 0)} L100,${200 - (threatsOverTime?.email?.[1] || 0)} L200,${200 - (threatsOverTime?.email?.[2] || 0)} L300,${200 - (threatsOverTime?.email?.[3] || 0)} L400,${200 - (threatsOverTime?.email?.[4] || 0)} L500,${200 - (threatsOverTime?.email?.[5] || 0)}`}
              fill="none" stroke="#ef4444" strokeWidth="3" strokeDasharray="8 4" />
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, delay: 0.5 }}
              d={`M0,${200 - (threatsOverTime?.url?.[0] || 0)} L100,${200 - (threatsOverTime?.url?.[1] || 0)} L200,${200 - (threatsOverTime?.url?.[2] || 0)} L300,${200 - (threatsOverTime?.url?.[3] || 0)} L400,${200 - (threatsOverTime?.url?.[4] || 0)} L500,${200 - (threatsOverTime?.url?.[5] || 0)}`}
              fill="none" stroke="#3b82f6" strokeWidth="3" />
            <path
              d={`M0,${200 - (threatsOverTime?.sms?.[0] || 0)} L100,${200 - (threatsOverTime?.sms?.[1] || 0)} L200,${200 - (threatsOverTime?.sms?.[2] || 0)} L300,${200 - (threatsOverTime?.sms?.[3] || 0)} L400,${200 - (threatsOverTime?.sms?.[4] || 0)} L500,${200 - (threatsOverTime?.sms?.[5] || 0)}`}
              fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="2 2" />
          </svg>
          <div className="flex justify-between mt-4 text-[8px] font-mono text-slate-600 uppercase">
            {(threatsOverTime?.months?.length > 0 ? threatsOverTime.months : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]).map(m => <span key={m}>{m}</span>)}
          </div>
        </div>
      </Card>

      <Card title="Risk Breakdown">
        <div className="h-[200px] flex items-center justify-center">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 36 36" className="w-full h-full rotate-[-90deg]">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray={`${riskDistribution?.psychological || 0}, 100`} />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#3b82f6" strokeWidth="4" strokeDasharray={`${riskDistribution?.technical || 0}, 100`} strokeDashoffset={`-${riskDistribution?.psychological || 0}`} />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray={`${riskDistribution?.behavioral || 0}, 100`} strokeDashoffset={`-${(riskDistribution?.psychological || 0) + (riskDistribution?.technical || 0)}`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center rotate-[90deg]">
              <span className="text-2xl font-black text-white">{Math.round(((stats?.phishing || 0) / (stats?.total || 1)) * 100)}%</span>
              <span className="text-[8px] font-bold text-slate-500">PHISH</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 mt-4">
          <div className="flex justify-between items-center"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div><span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Psychological</span></div><span className="text-[9px] font-mono text-white">{riskDistribution?.psychological || 0}%</span></div>
          <div className="flex justify-between items-center"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div><span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Technical</span></div><span className="text-[9px] font-mono text-white">{riskDistribution?.technical || 0}%</span></div>
          <div className="flex justify-between items-center"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500"></div><span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Behavioral</span></div><span className="text-[9px] font-mono text-white">{riskDistribution?.behavioral || 0}%</span></div>
        </div>
      </Card>
    </div>

    {/* Section 2: Triggers & Geo Map */}
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
      <Card title="Trigger Statistics">
        <div className="space-y-6 pt-2 h-full flex flex-col justify-center">
          {[
            { n: 'Urgency / Time Limits', v: triggerStats?.urgency || 0, c: 'var(--accent-red)' },
            { n: 'Suspicious Domain / TLD', v: triggerStats?.suspicious_domain || 0, c: 'var(--accent-blue)' },
            { n: 'Fear / Account Suspension', v: triggerStats?.fear || 0, c: 'var(--accent-red)' },
            { n: 'Authority / CEO Spoof', v: triggerStats?.authority || 0, c: 'var(--accent-gold)' }
          ].map((t, i) => (
            <div key={i}>
              <div className="flex justify-between text-[10px] font-bold text-slate-300 uppercase mb-2 tracking-widest">
                <span>{t.n}</span>
                <span className="font-mono">{t.v}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${t.v}%`, backgroundColor: t.c, boxShadow: `0 0 10px ${t.c}` }}></div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Geographic Threat Map">
        <div className="h-[300px] relative bg-white/[0.02] rounded-xl border border-white/5 overflow-hidden flex items-center justify-center">
          <svg viewBox="0 0 800 400" className="w-full h-full opacity-20 fill-white drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
            <path d="M150,100 C200,80 300,120 250,200 C200,280 100,250 150,100 Z M200,50 C220,40 250,60 230,80 Z" />
            <path d="M450,50 C600,60 700,200 550,300 C400,400 350,150 450,50 Z M650,250 C700,240 750,280 700,320 Z" />
          </svg>
          {geoThreats.map((gt, idx) => {
            const coords = {
              'USA': { top: '30%', left: '25%' },
              'Russia': { top: '20%', left: '80%' },
              'India': { top: '45%', left: '65%' },
              'China': { top: '35%', left: '75%' },
              'Nigeria': { top: '55%', left: '50%' },
              'Germany': { top: '25%', left: '55%' },
              'Brazil': { top: '70%', left: '35%' }
            };
            const pos = coords[gt.country] || { top: `${20 + Math.random() * 60}%`, left: `${20 + Math.random() * 60}%` };
            return (
              <div key={idx} style={{ position: 'absolute', top: pos.top, left: pos.left }}>
                <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                <div className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_15px_#ef4444]"></div>
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] font-black text-white whitespace-nowrap bg-black/50 px-1 rounded">{gt.country} ({gt.attacks})</div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-6 justify-center">
          <div className="flex items-center gap-2"><div className="w-2 h-2 bg-red-500 rounded-full"></div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">High Volume Origin</span></div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 bg-blue-500 rounded-full"></div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Telemetry</span></div>
        </div>
      </Card>
    </div>
  </div>
);

const ReportsView = ({ scanHistory, setResult, setActiveView, auth, fetchScanHistory, setInputText, setSubjectInput }) => {
  const handleGeneratePDF = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/reports/export/pdf', {
        responseType: 'blob',
      });

      let filename = `PsyShield_AuditReport_${new Date().toISOString().split('T')[0]}.pdf`;
      const disposition = response.headers['content-disposition'];
      if (disposition && disposition.indexOf('filename=') !== -1) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/[ '"]/g, '');
        }
      }

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);

    } catch (error) {
      console.error("PDF Generation failed:", error);
      alert("Failed to generate PDF report.");
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">TACTICAL REPORTS (ACTUAL DATA)</h2>
          <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Archive of analyzed entities & export logs - [SYNCED TO PORT 5000]</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (auth?.user?.id) fetchScanHistory(auth.user.id);
            }}
            className="glass-card px-4 py-2 border-blue-500/20 text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500/10 text-blue-400"
          >⟳ Sync Reports</button>
          <button
            onClick={handleGeneratePDF}
            className="px-4 py-2 bg-blue-600/20 border border-blue-500/50 text-[10px] font-black uppercase tracking-widest hover:bg-blue-600/40 text-blue-400 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)] rounded-lg"
          >Generate PDF Report</button>
          <button
            onClick={() => {
              setInputText('');
              setActiveView('analyze-threat');
            }}
            className="bg-blue-600 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500 transition-colors"
          >New Intel Audit</button>
        </div>
      </div>

      <Card className="p-0 border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] border-b border-white/5">
              <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Timestamp</th>
              <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Subject Reference</th>
              <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Risk Category</th>
              <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Confidence</th>
              <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {scanHistory.map((report, i) => (
              <tr key={report.id || i} className="hover:bg-white/[0.01] transition-colors group">
                <td className="p-4 text-[10px] font-mono text-slate-500">{report.time}</td>
                <td className="p-4 text-xs font-bold text-slate-300 truncate max-w-[300px]">{report.subject}</td>
                <td className="p-4">
                  <span className={`text-[9px] font-black px-2 py-1 rounded tracking-widest border ${report.category === 'PHISHING' || report.category === 'SUSPICIOUS'
                    ? 'bg-red-500/10 text-red-500 border-red-500/20'
                    : 'bg-green-500/10 text-green-500 border-green-500/20'
                    }`}>
                    {report.category}
                  </span>
                </td>
                <td className="p-4 text-[10px] font-mono text-slate-400">{report.confidence}</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => {
                      setResult(report.details);
                      if (setInputText) setInputText(report.body || '');
                      if (setSubjectInput) setSubjectInput(report.subject || '');
                      setActiveView('analyze-threat');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[10px] font-bold text-blue-500 uppercase hover:underline"
                  >
                    View Intel
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};


const AdminView = ({ adminStats, recentLogs }) => (
  <div className="flex flex-col gap-8 animate-slide-up">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">ADMINISTRATIVE CONSOLE</h2>
        <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">System permissioning & model control</p>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 1fr', gap: '2rem' }}>
      {/* User Management */}
      <Card title="User Management">
        <div className="flex justify-end mb-4">
          <button className="px-4 py-2 border border-white/10 rounded hover:bg-white/5 text-[9px] font-black text-white uppercase tracking-widest">+ Add New Operator</button>
        </div>
        <div className="space-y-2">
          {[
            { n: 'Admin_Root', r: 'Super Admin', s: 'Active', c: 'text-green-500', b: 'bg-green-500/20 border-green-500/30' },
            { n: 'SecOps_Lead', r: 'Analyst', s: 'Active', c: 'text-green-500', b: 'bg-green-500/20 border-green-500/30' },
            { n: 'Training_Bot', r: 'Service Account', s: 'Idle', c: 'text-slate-500', b: 'bg-slate-500/20 border-slate-500/30' }
          ].map(u => (
            <div key={u.n} className="flex justify-between items-center p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/20 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-white/10 text-xs font-black shadow-inner">
                  {u.n[0]}
                </div>
                <div>
                  <p className="text-[11px] font-bold text-white mb-0.5">{u.n}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{u.r}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${u.c} ${u.b}`}>{u.s}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Model Control */}
      <Card title="Model Operations Hub">
        <div className="flex flex-col gap-4 h-full">
          <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center mb-2">
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block mb-1">Psychological Engine Accuracy</span>
            <span className="text-xl font-black text-white">{Math.round((adminStats?.accuracy || 0) * 100)}% (Active)</span>
          </div>

          <button
            onClick={() => alert("Retraining initiated with 14,250 verified vectors...")}
            className="relative w-full py-4 bg-white/[0.02] border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 rounded-xl transition-all group overflow-hidden"
          >
            <div className="relative z-10 text-center">
              <p className="text-sm font-black text-white uppercase tracking-tight mb-1">Retrain PsyShield</p>
              <p className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">Last retrain: {adminStats?.last_retrain || 'N/A'}</p>
            </div>
          </button>

          <button
            onClick={() => alert("Dataset baseline updated.")}
            className="relative w-full py-4 bg-white/[0.02] border border-white/10 hover:border-green-500/50 hover:bg-green-500/10 rounded-xl transition-all group overflow-hidden mt-auto"
          >
            <div className="relative z-10 text-center">
              <p className="text-sm font-black text-white uppercase tracking-tight mb-1">Update Dataset Base</p>
              <p className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">{(adminStats?.total_trained_samples || adminStats?.total_trained || 0)} Core Vectors</p>
            </div>
          </button>
        </div>
      </Card>
    </div>

    {/* Logs Panel */}
    <Card title="Live System Telemetry" className="font-mono text-[10px] p-0 border-white/5 overflow-hidden">
      <div className="bg-white/[0.02] border-b border-white/5 p-3 flex gap-4">
        <span className="font-bold text-slate-400 uppercase tracking-widest">Active Runtime Logs</span>
      </div>
      <div className="h-[250px] overflow-y-auto space-y-2.5 p-4 bg-black/60 custom-scrollbar">
        {(recentLogs || []).map((log, i) => (
          <div key={i} className="flex gap-3">
            <span className="text-slate-600">{log.time}</span>
            <span className={`${log.level === 'ERR' ? 'text-red-500' : log.level === 'WARN' ? 'text-amber-500' : 'text-blue-500'} font-bold`}>[{log.level || 'INFO'}]</span>
            <span className="text-slate-300">[{log.source}] {log.message}</span>
          </div>
        ))}
        {(!recentLogs || recentLogs.length === 0) && <p className="text-slate-500 uppercase tracking-widest text-center mt-10">Waiting for system events...</p>}
      </div>
    </Card>
  </div>
);

const UserAwarenessView = ({ userAwareness, handleCompleteTraining, handleSimulateClick, setActiveChallenge, setMissionStep, setShowMissionHub }) => (
  <div className="flex flex-col gap-8 animate-slide-up">
    <div className="flex justify-between items-center bg-blue-500/5 border border-blue-500/10 p-6 rounded-2xl mb-8">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">USER AWARENESS MODULE</h2>
        <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Personalized risk profiling and training</p>
      </div>
      <button
        onClick={() => setShowMissionHub(true)}
        className="px-6 py-3 bg-black/40 backdrop-blur-md border border-blue-500/50 hover:bg-blue-600/20 text-blue-400 hover:text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(59,130,246,0.2)] flex items-center gap-2 group"
      >
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
        Launch Mission Directive Hub
      </button>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
      {/* Awareness Score */}
      <Card title="Awareness Score" className="flex flex-col items-center justify-center glow-blue">
        <div className="relative w-48 h-48 mb-6 mt-4">
          <svg viewBox="0 0 36 36" className="w-full h-full rotate-[-90deg]">
            <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
            <circle cx="18" cy="18" r="16" fill="none" stroke="var(--accent-blue)" strokeWidth="3" strokeDasharray={`${userAwareness?.awareness_score || 0}, 100`} strokeLinecap="round" className="drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black text-white">{userAwareness?.awareness_score || 0}</span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">out of 100</span>
          </div>
        </div>
        <div className="w-full p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-center">
          <p className="text-[10px] font-black tracking-[0.2em] text-blue-500 uppercase mb-1">Status</p>
          <p className="text-lg font-black text-white uppercase tracking-tight">{userAwareness?.behavior_profile || 'SAFE'}</p>
        </div>
      </Card>

      <div className="flex flex-col gap-8">
        {/* Weakness Analysis */}
        <Card title="Weakness Analysis">
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white/[0.02] p-6 rounded-xl border border-white/5 hover:border-red-500/30 transition-colors text-center relative group">
              <p className="text-3xl font-black text-red-500 mb-2">{userAwareness?.click_rate || '0%'}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Click Rate (Live)</p>
              <button
                onClick={handleSimulateClick}
                className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 bg-red-600 text-white text-[8px] font-black px-2 py-1 rounded shadow-lg hover:bg-red-500 transition-all uppercase tracking-tighter"
              >
                Simulate Attack
              </button>
            </div>
            <div className="bg-white/[0.02] p-6 rounded-xl border border-white/5 hover:border-amber-500/30 transition-colors text-center">
              <p className="text-2xl font-black text-amber-500 mb-2">{userAwareness?.risk_status || 'SAFE'}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Global Status</p>
            </div>
            <div className="bg-white/[0.02] p-6 rounded-xl border border-white/5 hover:border-blue-500/30 transition-colors text-center">
              <p className="text-3xl font-black text-blue-500 mb-2">{userAwareness?.suspicious_links_clicked || 0}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Detections Encountered</p>
            </div>
          </div>
        </Card>

        {/* Training Curriculum */}
        <Card title="Training Curriculum (Gamified)">
          <div className="grid grid-cols-2 gap-4">
            {(userAwareness?.trainingModules?.length > 0 ? userAwareness.trainingModules : [
              { m: 'Spotting Semantic Urgency', t: 'Theory', s: 'Pending', c: 'text-amber-500 border-amber-500/20 bg-amber-500/5 glow-pulse' },
              { m: 'Deconstructing Spoofed TLDs', t: 'Interactive', s: 'Pending', c: 'text-amber-500 border-amber-500/20 bg-amber-500/5' },
              { m: 'Phish-Box War Game', t: 'Simulation', s: 'Pending', c: 'text-amber-500 border-amber-500/20 bg-amber-500/5' },
              { m: 'Reporting Protocols', t: 'Policy', s: 'Pending', c: 'text-amber-500 border-amber-500/20 bg-amber-500/5' }
            ]).map((t, i) => (
              <div
                key={i}
                className={`p-4 border rounded-xl flex flex-col justify-between ${t.c} cursor-pointer hover:bg-white/5 transition-colors`}
                onClick={() => t.id && handleCompleteTraining(t.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border border-current">{t.t}</span>
                  <span className="text-[9px] font-bold uppercase tracking-widest">{t.s}</span>
                </div>
                <p className="text-sm font-black text-white">{t.m}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  </div>
);

const ModelInsightsView = ({ result }) => {
  const modelComparison = result?.model_comparison || {
    "Logistic Regression": "Pending",
    "Random Forest": "Pending",
    "XGBoost": "Pending"
  };

  return (
    <div className="flex flex-col gap-8 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-1">MODEL INSIGHTS (XAI)</h2>
          <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Explainable AI & model introspection</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <Card title="Live Model Consensus">
          <div className="space-y-6 pt-4 h-full flex flex-col justify-center">
            {Object.entries(modelComparison).map(([model, prediction]) => (
              <div key={model} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{model}</span>
                <span className={`text-xs font-black uppercase tracking-widest px-2 py-0.5 rounded border ${prediction === 'Phishing' ? 'text-red-500 border-red-500/20 bg-red-500/10' : 'text-green-500 border-green-500/20 bg-green-500/10'}`}>
                  {prediction}
                </span>
              </div>
            ))}

            <div className="mt-4 pt-4 border-t border-white/5 text-center">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Ensemble Confidence Average</span>
              <p className="text-2xl font-black text-white mt-1">{result ? (result.confidence * 100).toFixed(1) : "--"}%</p>
            </div>
          </div>
        </Card>

        <Card title="Feature Contribution (Macro)">
          <div className="flex flex-col h-full justify-center">
            <div className="h-16 w-full rounded-2xl overflow-hidden flex shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10 mb-8">
              <div className="h-full bg-blue-500 flex items-center justify-center relative group" style={{ width: '78%' }}>
                <span className="text-white font-black text-xs tracking-widest">TEXT (78%)</span>
              </div>
              <div className="h-full bg-red-500 flex items-center justify-center relative group" style={{ width: '12%' }}>
                <span className="text-white font-black text-[10px] tracking-widest">PSYCH</span>
              </div>
              <div className="h-full bg-amber-500 flex items-center justify-center relative group" style={{ width: '10%' }}>
                <span className="text-white font-black text-[9px] tracking-widest">URL</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="text-center p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <p className="text-2xl font-black text-blue-500">78%</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Text Features</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-2xl font-black text-red-500">12%</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Psych Signals</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <p className="text-2xl font-black text-amber-500">10%</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">URL Metrics</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
        <Card title="Performance Metrics">
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl text-center">
                <p className="text-2xl font-black text-white">0.96</p>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Precision</p>
              </div>
              <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl text-center">
                <p className="text-2xl font-black text-white">0.94</p>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Recall</p>
              </div>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-xl text-center glow-blue">
              <p className="text-3xl font-black text-blue-500">0.95</p>
              <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">F1-Score Total</p>
            </div>
          </div>
        </Card>

        <Card title="Psychological Trigger Impact">
          <div className="grid grid-cols-2 gap-x-12 gap-y-4 pt-2 h-full flex flex-col justify-center">
            {Object.entries(result?.psychological_analysis || {
              "urgency": 0.85, "fear": 0.72, "authority": 0.45, "reward": 0.30, "emotional": 0.15
            }).map(([label, score], i) => (
              <div key={i} className="flex items-center gap-4 mb-2">
                <span className="w-24 text-[10px] font-mono font-bold text-slate-300 text-right truncate uppercase">{label}</span>
                <div className="flex-1 h-2.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${score > 0.5 ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-blue-400'}`}
                    style={{ width: `${score * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default App;