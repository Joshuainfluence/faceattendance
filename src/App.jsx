import { useState, useRef, useEffect, useCallback } from "react";

// ─── THEME ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#0d0f14", surface: "#13161e", card: "#181c28", border: "#222840",
  accent: "#4f8fff", accentDim: "#4f8fff18", accentGlow: "#4f8fff33",
  success: "#00e096", successDim: "#00e09618",
  danger: "#ff4d6d", dangerDim: "#ff4d6d18",
  warn: "#ffbe0b", warnDim: "#ffbe0b18",
  purple: "#a78bfa", purpleDim: "#a78bfa18",
  text: "#e8edf5", muted: "#5a6480", subtle: "#2a3050",
};

// ─── INDEXEDDB LAYER ─────────────────────────────────────────────────────────
const DB_NAME = "SchoolFaceTrackDB";
const DB_VER  = 1;

function openDB() {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("students")) {
        const s = db.createObjectStore("students", { keyPath: "id" });
        s.createIndex("classId", "classId", { unique: false });
      }
      if (!db.objectStoreNames.contains("attendance")) {
        const a = db.createObjectStore("attendance", { keyPath: "id", autoIncrement: true });
        a.createIndex("studentId", "studentId", { unique: false });
        a.createIndex("date",      "date",      { unique: false });
        a.createIndex("classId",   "classId",   { unique: false });
      }
      if (!db.objectStoreNames.contains("classes")) {
        db.createObjectStore("classes", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
    };
    req.onsuccess = () => res(req.result);
    req.onerror   = () => rej(req.error);
  });
}

async function dbGetAll(store) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx  = db.transaction(store, "readonly");
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => res(req.result);
    req.onerror   = () => rej(req.error);
  });
}

async function dbPut(store, obj) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx  = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).put(obj);
    req.onsuccess = () => res(req.result);
    req.onerror   = () => rej(req.error);
  });
}

async function dbDelete(store, key) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx  = db.transaction(store, "readwrite");
    const req = tx.objectStore(store).delete(key);
    req.onsuccess = () => res();
    req.onerror   = () => rej(req.error);
  });
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const todayStr  = () => new Date().toISOString().split("T")[0];
const fmtDate   = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const fmtTime   = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
const uid       = ()  => `${Date.now()}-${Math.random().toString(36).slice(2,8)}`;

function exportCSV(rows, filename) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]).filter(k => k !== "photo");
  const csv  = [keys.join(","), ...rows.map(r => keys.map(k => `"${(r[k]??'').toString().replace(/"/g,'""')}"`).join(","))].join("\n");
  const a    = document.createElement("a");
  a.href     = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
}

// ─── RESPONSIVE HOOK ─────────────────────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return isMobile;
}

// ─── SHARED UI ───────────────────────────────────────────────────────────────
const inpStyle = {
  background: C.surface, border: `1px solid ${C.border}`, color: C.text,
  padding: "10px 14px", borderRadius: 8, fontFamily: "inherit",
  fontSize: 13, outline: "none", width: "100%", boxSizing: "border-box",
  transition: "border-color .2s", WebkitAppearance: "none",
};

function Btn({ label, onClick, disabled, color = "accent", sm, full, icon }) {
  const colors = {
    accent:  { bg: `linear-gradient(135deg,${C.accent},#2563eb)`,  text: "#fff",    shadow: C.accentGlow },
    success: { bg: `linear-gradient(135deg,${C.success},#059669)`, text: "#0a0f14", shadow: C.successDim },
    danger:  { bg: C.dangerDim,   text: C.danger,  shadow: "none", border: `1px solid ${C.danger}44` },
    ghost:   { bg: C.accentDim,   text: C.accent,  shadow: "none", border: `1px solid ${C.accent}33` },
    purple:  { bg: C.purpleDim,   text: C.purple,  shadow: "none", border: `1px solid ${C.purple}44` },
  };
  const s = colors[color] || colors.accent;
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: disabled ? C.subtle : s.bg,
      border: s.border || "none",
      color: disabled ? C.muted : s.text,
      padding: sm ? "6px 14px" : "10px 20px",
      borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "inherit", fontWeight: 700, fontSize: sm ? 11 : 13,
      letterSpacing: .3, transition: "all .2s", flexShrink: 0,
      boxShadow: (!disabled && s.shadow !== "none") ? `0 0 20px ${s.shadow}` : "none",
      width: full ? "100%" : "auto", display: "inline-flex", alignItems: "center",
      justifyContent: "center", gap: 6, WebkitTapHighlightColor: "transparent",
      touchAction: "manipulation",
    }}>
      {icon && <span>{icon}</span>}{label}
    </button>
  );
}

function Badge({ label, color = C.accent, pulse }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 99, fontSize: 10, fontWeight: 700, letterSpacing: .8,
      background: color + "22", color, border: `1px solid ${color}44`, whiteSpace: "nowrap",
    }}>
      {pulse && <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block", animation: "blink 1.2s ease-in-out infinite", boxShadow: `0 0 6px ${color}` }} />}
      {label}
    </span>
  );
}

function StatCard({ icon, label, value, color = C.accent, sub }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 70, height: 70, background: `radial-gradient(circle at top right, ${color}18, transparent)`, borderRadius: "0 14px 0 70px" }} />
      <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color, letterSpacing: -1 }}>{value}</div>
      <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color: color + "99", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function ScanLine({ active }) {
  return active ? (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${C.accent},transparent)`, boxShadow: `0 0 18px ${C.accent}`, animation: "scan 2s linear infinite" }} />
    </div>
  ) : null;
}

function CornerFrame({ color = C.accent }) {
  const s = (x) => ({ position: "absolute", width: 18, height: 18, borderColor: color, borderStyle: "solid", ...x });
  return (<>
    <div style={s({ top: 8, left: 8, borderWidth: "2px 0 0 2px" })} />
    <div style={s({ top: 8, right: 8, borderWidth: "2px 2px 0 0" })} />
    <div style={s({ bottom: 8, left: 8, borderWidth: "0 0 2px 2px" })} />
    <div style={s({ bottom: 8, right: 8, borderWidth: "0 2px 2px 0" })} />
  </>);
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 0 }}
      onClick={onClose}>
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: "16px 16px 0 0",
        padding: "24px 20px 32px",
        maxWidth: 540, width: "100%", maxHeight: "92vh", overflowY: "auto",
        animation: "slideUp .25s ease",
      }} onClick={e => e.stopPropagation()}>
        <div style={{ width: 40, height: 4, background: C.border, borderRadius: 2, margin: "0 auto 20px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 22, padding: "0 4px", lineHeight: 1 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const isMobile = useIsMobile();

  // ── State ──
  const [tab, setTab] = useState("dashboard");
  const [students, setStudents]   = useState([]);
  const [classes, setClasses]     = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [apiKey, setApiKey]       = useState("");
  const [showKeyBar, setShowKeyBar] = useState(false);
  const [selectedClass, setSelectedClass] = useState("all");
  const [loading, setLoading]     = useState(true);
  const [toast, setToast]         = useState(null);

  // Scan
  const videoRef   = useRef(null);
  const canvasRef  = useRef(null);
  const streamRef  = useRef(null);
  const [cameraOn, setCameraOn]   = useState(false);
  const [scanning, setScanning]   = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [camError, setCamError]   = useState("");

  // Enroll modal
  const enrollVideoRef  = useRef(null);
  const enrollCanvasRef = useRef(null);
  const enrollStreamRef = useRef(null);
  const [showEnroll, setShowEnroll]   = useState(false);
  const [enrollStep, setEnrollStep]   = useState("form");
  const [enrollName, setEnrollName]   = useState("");
  const [enrollSurname, setEnrollSurname] = useState("");
  const [enrollClassId, setEnrollClassId] = useState("");
  const [enrollStudentId, setEnrollStudentId] = useState("");
  const [enrollPhoto, setEnrollPhoto] = useState(null);
  const [enrollCamOn, setEnrollCamOn] = useState(false);

  // Class modal
  const [showClassModal, setShowClassModal] = useState(false);
  const [newClassName, setNewClassName]     = useState("");
  const [newClassGrade, setNewClassGrade]   = useState("");

  // Reports
  const [reportDate, setReportDate] = useState(todayStr());
  const [reportClass, setReportClass] = useState("all");

  // ── Load from DB ──
  useEffect(() => {
    async function load() {
      try {
        const [s, c, a, settings] = await Promise.all([
          dbGetAll("students"), dbGetAll("classes"),
          dbGetAll("attendance"), dbGetAll("settings"),
        ]);
        setStudents(s); setClasses(c); setAttendance(a);
        const keyRow = settings.find(x => x.key === "apiKey");
        if (keyRow) setApiKey(keyRow.value);
      } catch (e) { showToast("DB error: " + e.message, "danger"); }
      setLoading(false);
    }
    load();
  }, []);

  // ── Toast ──
  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  // ── Save API key ──
  async function saveApiKey(key) {
    setApiKey(key);
    await dbPut("settings", { key: "apiKey", value: key });
  }

  // ── Camera ──
  const startScanCam = useCallback(async () => {
    setCamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 } } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCameraOn(true);
    } catch { setCamError("Camera access denied or unavailable."); }
  }, []);

  const stopScanCam = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    setCameraOn(false); setScanning(false); setScanResult(null);
  }, []);

  const startEnrollCam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 } } });
      enrollStreamRef.current = stream;
      if (enrollVideoRef.current) { enrollVideoRef.current.srcObject = stream; await enrollVideoRef.current.play(); }
      setEnrollCamOn(true);
    } catch { showToast("Camera denied", "danger"); }
  }, []);

  const stopEnrollCam = useCallback(() => {
    enrollStreamRef.current?.getTracks().forEach(t => t.stop());
    setEnrollCamOn(false);
  }, []);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    enrollStreamRef.current?.getTracks().forEach(t => t.stop());
  }, []);

  function captureFrame(vRef, cRef) {
    const v = vRef.current, c = cRef.current;
    if (!v || !c) return null;
    c.width = v.videoWidth || 640; c.height = v.videoHeight || 480;
    c.getContext("2d").drawImage(v, 0, 0);
    return c.toDataURL("image/jpeg", 0.85);
  }

  // ── Enroll student ──
  function resetEnroll() {
    setEnrollStep("form"); setEnrollName(""); setEnrollSurname("");
    setEnrollClassId(""); setEnrollStudentId(""); setEnrollPhoto(null);
    stopEnrollCam();
  }

  async function saveStudent() {
    if (!enrollName.trim() || !enrollPhoto) return;
    const student = {
      id: uid(), name: enrollName.trim(), surname: enrollSurname.trim(),
      classId: enrollClassId, studentId: enrollStudentId.trim(),
      photo: enrollPhoto, enrolledAt: new Date().toISOString(),
    };
    await dbPut("students", student);
    setStudents(prev => [...prev, student]);
    setEnrollStep("done");
    showToast(`${student.name} enrolled successfully!`);
    setTimeout(() => { resetEnroll(); setShowEnroll(false); }, 1800);
  }

  // ── Class management ──
  async function addClass() {
    if (!newClassName.trim()) return;
    const cls = { id: uid(), name: newClassName.trim(), grade: newClassGrade.trim(), createdAt: new Date().toISOString() };
    await dbPut("classes", cls);
    setClasses(prev => [...prev, cls]);
    setNewClassName(""); setNewClassGrade(""); setShowClassModal(false);
    showToast(`Class "${cls.name}" created!`);
  }

  async function deleteClass(id) {
    await dbDelete("classes", id);
    setClasses(prev => prev.filter(c => c.id !== id));
    showToast("Class deleted", "warn");
  }

  async function deleteStudent(id) {
    await dbDelete("students", id);
    setStudents(prev => prev.filter(s => s.id !== id));
    showToast("Student removed", "warn");
  }

  // ── Face scan & mark attendance ──
  async function identifyFace(liveB64) {
    const pool = selectedClass === "all" ? students : students.filter(s => s.classId === selectedClass);
    if (!pool.length) return { detected: false, name: null, confidence: 0, message: "No students enrolled." };

    const parts = [{ text: "ENROLLED STUDENT REFERENCE PHOTOS:" }];
    pool.forEach((s, i) => {
      parts.push({ text: `Student ${i + 1}: ${s.name} ${s.surname} (ID:${s.id})` });
      parts.push({ inline_data: { mime_type: "image/jpeg", data: s.photo.split(",")[1] } });
    });
    parts.push({ text: "LIVE SCAN PHOTO:" });
    parts.push({ inline_data: { mime_type: "image/jpeg", data: liveB64 } });
    parts.push({ text: `Compare the live photo to each reference. Reply ONLY valid JSON:\n{"detected":true/false,"studentId":"exact id or null","confidence":0-100,"message":"brief status"}\nRules: no face=detected false; face but no match=detected true, studentId null, confidence 0; match=detected true, studentId="the id string", confidence 0-100.` });

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts }] }) }
    );
    const data = await resp.json();
    if (data.error) throw new Error(data.error.message);
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  }

  async function handleScan() {
    if (!cameraOn) { await startScanCam(); return; }
    if (!apiKey) { setShowKeyBar(true); showToast("Enter your Gemini API key first", "warn"); return; }
    setScanning(true); setScanResult(null);
    try {
      const dataUrl = captureFrame(videoRef, canvasRef);
      if (!dataUrl) throw new Error("Could not capture frame");
      const b64 = dataUrl.split(",")[1];
      const json = await identifyFace(b64);
      const now  = new Date();
      if (json.detected && json.studentId) {
        const student = students.find(s => s.id === json.studentId);
        if (!student) { setScanResult({ status: "unknown", message: "No match found" }); return; }
        const todayRecs = attendance.filter(a => a.studentId === student.id && a.date === todayStr());
        if (todayRecs.length > 0) {
          setScanResult({ status: "duplicate", student, message: "Already marked present today", confidence: json.confidence });
          return;
        }
        const record = {
          studentId: student.id, studentName: `${student.name} ${student.surname}`,
          studentIdNum: student.studentId, classId: student.classId,
          date: todayStr(), time: now.toISOString(),
          confidence: json.confidence, markedBy: "face-scan",
        };
        const savedId = await dbPut("attendance", record);
        const saved   = { ...record, id: savedId };
        setAttendance(prev => [saved, ...prev]);
        setScanResult({ status: "success", student, ...record, message: json.message || "Attendance marked!" });
        showToast(`✓ ${student.name} ${student.surname} — Present!`);
      } else {
        setScanResult({ status: json.detected ? "unknown" : "no-face", message: json.message || (json.detected ? "Not recognised" : "No face detected"), confidence: 0 });
      }
    } catch (e) {
      setScanResult({ status: "error", message: e.message });
      showToast(e.message, "danger");
    }
    setScanning(false);
  }

  // ── Derived data ──
  const todayAttendance  = attendance.filter(a => a.date === todayStr());
  const presentTodayIds  = new Set(todayAttendance.map(a => a.studentId));
  const filteredStudents = selectedClass === "all" ? students : students.filter(s => s.classId === selectedClass);
  const className = (id) => classes.find(c => c.id === id)?.name || "Unassigned";

  const reportAttendance = attendance.filter(a =>
    a.date === reportDate && (reportClass === "all" || a.classId === reportClass)
  );
  const reportStudents = students.filter(s => reportClass === "all" || s.classId === reportClass);

  // ── Export ──
  function exportTodayCSV() {
    const rows = todayAttendance.map(a => ({
      Name: a.studentName, StudentID: a.studentIdNum,
      Class: className(a.classId), Date: a.date,
      Time: fmtTime(a.time), Confidence: a.confidence + "%",
    }));
    exportCSV(rows, `attendance-${todayStr()}.csv`);
  }

  function exportReportCSV() {
    const rows = reportStudents.map(s => ({
      Name: `${s.name} ${s.surname}`, StudentID: s.studentId,
      Class: className(s.classId),
      Status: presentTodayIds.has(s.id) ? "Present" : "Absent",
      Date: reportDate,
      Time: reportAttendance.find(a => a.studentId === s.id) ? fmtTime(reportAttendance.find(a => a.studentId === s.id).time) : "-",
    }));
    exportCSV(rows, `report-${reportDate}.csv`);
  }

  // ── NAV ──
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "scan",      label: "Scan",      icon: "◉" },
    { id: "students",  label: "Students",  icon: "👤" },
    { id: "classes",   label: "Classes",   icon: "🏫" },
    { id: "reports",   label: "Reports",   icon: "📊" },
  ];

  const BOTTOM_NAV_HEIGHT = 64;
  const TOP_HEADER_HEIGHT = 58;

  if (loading) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontFamily: "inherit" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⬡</div>
        <div style={{ fontSize: 12, letterSpacing: 2 }}>LOADING DATABASE…</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans', 'Segoe UI', sans-serif", fontSize: 14 }}>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=DM+Mono:wght@400;500&display=swap');
        @keyframes scan { 0%{top:0%} 100%{top:100%} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, select, textarea { font-size: 16px !important; }
        input::placeholder { color: ${C.muted}; }
        select option { background: ${C.card}; color: ${C.text}; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: ${C.surface}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
        button, a { -webkit-tap-highlight-color: transparent; }

        /* Responsive stat grid */
        .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .scan-grid { display: grid; grid-template-columns: 1fr 320px; gap: 20px; }
        .student-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
        .class-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
        .enroll-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .report-filter-grid { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; align-items: end; }
        .preview-row { display: flex; gap: 20px; align-items: flex-start; }
        .desktop-tabs { display: flex; gap: 2px; }
        .mobile-bottom-nav { display: none; }
        .header-badges { display: flex; gap: 8px; align-items: center; }

        @media (max-width: 767px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .dashboard-grid { grid-template-columns: 1fr; gap: 14px; }
          .scan-grid { grid-template-columns: 1fr; gap: 14px; }
          .student-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
          .class-grid { grid-template-columns: 1fr; gap: 10px; }
          .enroll-form-grid { grid-template-columns: 1fr; gap: 10px; }
          .report-filter-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
          .preview-row { flex-direction: column; align-items: stretch; }
          .desktop-tabs { display: none; }
          .mobile-bottom-nav { 
            display: flex; position: fixed; bottom: 0; left: 0; right: 0;
            background: ${C.surface}; border-top: 1px solid ${C.border};
            z-index: 50; padding-bottom: env(safe-area-inset-bottom, 0px);
          }
          .header-badges { display: none; }
        }
        @media (max-width: 480px) {
          .stat-grid { grid-template-columns: repeat(2, 1fr); gap: 8px; }
        }
        @media (min-width: 768px) and (max-width: 1024px) {
          .stat-grid { grid-template-columns: repeat(4, 1fr); }
          .scan-grid { grid-template-columns: 1fr 280px; }
          .dashboard-grid { grid-template-columns: 1fr 1fr; }
        }

        /* Table responsiveness */
        .report-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .report-table { width: 100%; border-collapse: collapse; min-width: 560px; }
        
        /* Hide less important table columns on small screens */
        @media (max-width: 600px) {
          .col-confidence, .col-id { display: none; }
        }
      `}</style>

      {/* ── TOAST ── */}
      {toast && (
        <div style={{
          position: "fixed", bottom: isMobile ? BOTTOM_NAV_HEIGHT + 12 : 24, right: isMobile ? 12 : 24, left: isMobile ? 12 : "auto",
          zIndex: 999,
          background: toast.type === "danger" ? C.dangerDim : toast.type === "warn" ? C.warnDim : C.successDim,
          border: `1px solid ${toast.type === "danger" ? C.danger : toast.type === "warn" ? C.warn : C.success}55`,
          color: toast.type === "danger" ? C.danger : toast.type === "warn" ? C.warn : C.success,
          padding: "12px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600,
          animation: "slideUp .3s ease", maxWidth: 360, boxShadow: "0 8px 32px #0006",
        }}>{toast.msg}</div>
      )}

      {/* ── HEADER ── */}
      <div style={{
        background: C.surface, borderBottom: `1px solid ${C.border}`,
        padding: isMobile ? "0 14px" : "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: TOP_HEADER_HEIGHT, position: "sticky", top: 0, zIndex: 40,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: `linear-gradient(135deg,${C.accent},#2563eb)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, boxShadow: `0 0 14px ${C.accentGlow}`, flexShrink: 0 }}>⬡</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: .5, color: C.accent, lineHeight: 1.2 }}>SchoolTrack</div>
            <div style={{ fontSize: 8, color: C.muted, letterSpacing: 1.5, fontFamily: "'DM Mono', monospace" }}>AI ATTENDANCE</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div className="header-badges">
            <Badge label={`${presentTodayIds.size} Present`} color={C.success} />
            <Badge label={apiKey ? "AI READY" : "NO KEY"} color={apiKey ? C.accent : C.warn} pulse={!!apiKey} />
          </div>
          <button onClick={() => setShowKeyBar(v => !v)} style={{
            background: C.accentDim, border: `1px solid ${C.accent}33`, color: C.accent,
            padding: isMobile ? "6px 10px" : "5px 12px",
            borderRadius: 7, cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "inherit",
            whiteSpace: "nowrap", WebkitTapHighlightColor: "transparent",
          }}>
            {isMobile ? "🔑" : (apiKey ? "⚙ KEY" : "+ API KEY")}
          </button>
        </div>
      </div>

      {/* ── API KEY BAR ── */}
      {showKeyBar && (
        <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: isMobile ? "10px 14px" : "10px 24px", display: "flex", gap: 10, alignItems: "center", animation: "slideUp .2s ease" }}>
          <span style={{ fontSize: 10, color: C.muted, whiteSpace: "nowrap", fontFamily: "'DM Mono', monospace" }}>GEMINI KEY:</span>
          <input type="password" value={apiKey} onChange={e => saveApiKey(e.target.value)}
            placeholder="AIza... (saved to browser)" style={{ ...inpStyle, flex: 1 }} />
          <Btn label="✓" onClick={() => setShowKeyBar(false)} sm />
        </div>
      )}

      {/* ── DESKTOP NAV TABS ── */}
      <div className="desktop-tabs" style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "14px 18px", border: "none", cursor: "pointer", borderRadius: "8px 8px 0 0",
            background: "transparent", color: tab === t.id ? C.accent : C.muted,
            fontFamily: "inherit", fontWeight: 700, fontSize: 12, letterSpacing: .3,
            borderBottom: tab === t.id ? `2px solid ${C.accent}` : "2px solid transparent",
            transition: "all .2s", display: "flex", alignItems: "center", gap: 6,
          }}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* ── CONTENT ── */}
      <div style={{
        padding: isMobile ? "16px 14px" : "24px",
        maxWidth: 1100, margin: "0 auto",
        paddingBottom: isMobile ? BOTTOM_NAV_HEIGHT + 16 : 24,
      }}>

        {/* ══════════════ DASHBOARD ══════════════ */}
        {tab === "dashboard" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, letterSpacing: -.3 }}>
                Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"} 👋
              </div>
              <div style={{ color: C.muted, marginTop: 3, fontSize: 12 }}>
                {fmtDate(new Date())} · {classes.length} classes · {students.length} students
              </div>
            </div>

            <div className="stat-grid" style={{ marginBottom: 18 }}>
              <StatCard icon="👥" label="Total Students" value={students.length} color={C.accent} />
              <StatCard icon="✅" label="Present Today" value={presentTodayIds.size} color={C.success} sub={`${students.length ? Math.round(presentTodayIds.size / students.length * 100) : 0}% rate`} />
              <StatCard icon="❌" label="Absent Today" value={students.length - presentTodayIds.size} color={C.danger} />
              <StatCard icon="🏫" label="Classes" value={classes.length} color={C.purple} />
            </div>

            <div className="dashboard-grid">
              {/* Class-wise today */}
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: isMobile ? 16 : 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Attendance by Class</div>
                  <Btn label="↓ CSV" onClick={exportTodayCSV} sm color="ghost" />
                </div>
                {classes.length === 0 && <div style={{ color: C.muted, fontSize: 12, textAlign: "center", padding: "20px 0" }}>No classes yet</div>}
                {classes.map(cls => {
                  const total   = students.filter(s => s.classId === cls.id).length;
                  const present = todayAttendance.filter(a => a.classId === cls.id).length;
                  const pct     = total ? Math.round(present / total * 100) : 0;
                  return (
                    <div key={cls.id} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{cls.name} {cls.grade && `· ${cls.grade}`}</span>
                        <span style={{ fontSize: 12, color: pct >= 75 ? C.success : pct >= 50 ? C.warn : C.danger, fontWeight: 700 }}>{present}/{total}</span>
                      </div>
                      <div style={{ height: 6, background: C.subtle, borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: pct >= 75 ? C.success : pct >= 50 ? C.warn : C.danger, borderRadius: 3, transition: "width 1s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent scans */}
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: isMobile ? 16 : 20 }}>
                <div style={{ fontWeight: 700, marginBottom: 14, fontSize: 14 }}>Recent Check-ins</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: isMobile ? 260 : 300, overflowY: "auto" }}>
                  {todayAttendance.length === 0 && <div style={{ color: C.muted, fontSize: 12, textAlign: "center", padding: "20px 0" }}>No check-ins today</div>}
                  {[...todayAttendance].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 20).map((rec, i) => {
                    const stu = students.find(s => s.id === rec.studentId);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: C.surface, borderRadius: 8, animation: i === 0 ? "slideUp .3s ease" : "none" }}>
                        {stu?.photo
                          ? <img src={stu.photo} style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.success}44`, flexShrink: 0 }} />
                          : <div style={{ width: 30, height: 30, borderRadius: "50%", background: C.successDim, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>👤</div>
                        }
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{rec.studentName}</div>
                          <div style={{ fontSize: 10, color: C.muted }}>{className(rec.classId)}</div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontSize: 11, color: C.success, fontWeight: 700 }}>{fmtTime(rec.time)}</div>
                          <div style={{ fontSize: 9, color: C.muted, fontFamily: "'DM Mono', monospace" }}>{rec.confidence}%</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════ SCAN ══════════════ */}
        {tab === "scan" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div className="scan-grid">
              <div>
                {/* Class filter */}
                <div style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: C.muted, whiteSpace: "nowrap" }}>Class:</span>
                  <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} style={{ ...inpStyle, flex: 1 }}>
                    <option value="all">All Students</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.grade}</option>)}
                  </select>
                </div>

                {/* Camera */}
                <div style={{
                  position: "relative", borderRadius: 14, background: C.card,
                  border: `1px solid ${scanning ? C.warn : scanResult?.status === "success" ? C.success : C.border}`,
                  overflow: "hidden", aspectRatio: "4/3",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: scanResult?.status === "success" ? `0 0 32px ${C.success}22` : "none",
                }}>
                  <video ref={videoRef} style={{ width: "100%", height: "100%", objectFit: "cover", display: cameraOn ? "block" : "none", transform: "scaleX(-1)" }} playsInline muted />
                  {!cameraOn && (
                    <div style={{ textAlign: "center", color: C.muted }}>
                      <div style={{ fontSize: 48, marginBottom: 10 }}>◎</div>
                      <div style={{ fontSize: 11, letterSpacing: 2 }}>CAMERA INACTIVE</div>
                      <div style={{ fontSize: 10, marginTop: 4, color: C.muted + "88" }}>Tap Scan to activate</div>
                    </div>
                  )}
                  <ScanLine active={scanning} />
                  <CornerFrame color={scanning ? C.warn : scanResult?.status === "success" ? C.success : C.accent} />
                  {cameraOn && <div style={{ position: "absolute", bottom: 10, left: 10 }}><Badge label="LIVE" color={C.danger} pulse /></div>}
                  {scanning && (
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 56, height: 56, border: `2px solid ${C.accent}`, borderRadius: "50%", borderTopColor: "transparent", animation: "scan 1s linear infinite" }} />
                      <div style={{ fontSize: 10, letterSpacing: 2, color: C.accent, fontFamily: "'DM Mono', monospace" }}>ANALYSING…</div>
                    </div>
                  )}
                  <canvas ref={canvasRef} style={{ display: "none" }} />
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <Btn label={!cameraOn ? "▶ Start Camera" : scanning ? "⬡ Scanning..." : "◉ Scan Face"} onClick={handleScan} disabled={scanning} full />
                  {cameraOn && <Btn label="■ Stop" onClick={stopScanCam} color="danger" />}
                </div>
                {camError && <div style={{ marginTop: 10, padding: "10px 14px", background: C.dangerDim, border: `1px solid ${C.danger}44`, borderRadius: 8, color: C.danger, fontSize: 12 }}>{camError}</div>}
                {students.length === 0 && (
                  <div style={{ marginTop: 12, padding: "12px 16px", background: C.warnDim, border: `1px solid ${C.warn}44`, borderRadius: 8, color: C.warn, fontSize: 12, lineHeight: 1.7 }}>
                    ⚠ No students enrolled. Go to <strong>Students</strong> tab to add students.
                  </div>
                )}

                {/* On mobile: show scan result inline below camera */}
                {isMobile && (
                  <div style={{ marginTop: 14 }}>
                    <ScanResultPanel scanResult={scanResult} students={students} classes={classes} className={className} fmtTime={fmtTime} C={C} />
                  </div>
                )}
              </div>

              {/* Desktop: result panel + present list */}
              {!isMobile && (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <ScanResultPanel scanResult={scanResult} students={students} classes={classes} className={className} fmtTime={fmtTime} C={C} />
                  <PresentList filteredStudents={filteredStudents} presentTodayIds={presentTodayIds} className={className} C={C} />
                </div>
              )}
            </div>

            {/* Mobile: present list below */}
            {isMobile && (
              <div style={{ marginTop: 14 }}>
                <PresentList filteredStudents={filteredStudents} presentTodayIds={presentTodayIds} className={className} C={C} compact />
              </div>
            )}
          </div>
        )}

        {/* ══════════════ STUDENTS ══════════════ */}
        {tab === "students" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 10 }}>
              <div>
                <div style={{ fontSize: isMobile ? 18 : 20, fontWeight: 800 }}>Students</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{students.length} enrolled</div>
              </div>
              <Btn label={isMobile ? "+ Enroll" : "+ Enroll Student"} onClick={() => { resetEnroll(); setShowEnroll(true); }} icon="👤" />
            </div>

            {/* Filter by class */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {["all", ...classes.map(c => c.id)].map(id => (
                <button key={id} onClick={() => setSelectedClass(id)} style={{
                  padding: "5px 12px", borderRadius: 20, border: `1px solid ${selectedClass === id ? C.accent : C.border}`,
                  background: selectedClass === id ? C.accentDim : "transparent",
                  color: selectedClass === id ? C.accent : C.muted,
                  cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
                  WebkitTapHighlightColor: "transparent", touchAction: "manipulation",
                }}>
                  {id === "all" ? "All" : className(id)}
                </button>
              ))}
            </div>

            {filteredStudents.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: C.muted }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>No students yet</div>
                <div style={{ fontSize: 12 }}>Tap "+ Enroll Student" to add students</div>
              </div>
            ) : (
              <div className="student-grid">
                {filteredStudents.map(s => {
                  const present = presentTodayIds.has(s.id);
                  const cls     = classes.find(c => c.id === s.classId);
                  return (
                    <div key={s.id} style={{ background: C.card, border: `1px solid ${present ? C.success + "44" : C.border}`, borderRadius: 12, overflow: "hidden", position: "relative", boxShadow: present ? `0 0 14px ${C.success}18` : "none" }}>
                      <div style={{ position: "relative", aspectRatio: "1", background: C.surface }}>
                        {s.photo
                          ? <img src={s.photo} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: C.muted }}>👤</div>
                        }
                        {present && <div style={{ position: "absolute", top: 6, right: 6 }}><Badge label="✓" color={C.success} /></div>}
                      </div>
                      <div style={{ padding: "10px 12px" }}>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{s.name} {s.surname}</div>
                        <div style={{ fontSize: 11, color: C.muted, marginTop: 1 }}>{cls ? `${cls.name} ${cls.grade || ""}` : "Unassigned"}</div>
                        {s.studentId && <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono', monospace", marginTop: 1 }}>ID: {s.studentId}</div>}
                      </div>
                      <button onClick={() => deleteStudent(s.id)} style={{ position: "absolute", top: 6, left: 6, background: C.dangerDim, border: `1px solid ${C.danger}44`, color: C.danger, borderRadius: 6, padding: "2px 7px", cursor: "pointer", fontSize: 11, WebkitTapHighlightColor: "transparent" }}>✕</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══════════════ CLASSES ══════════════ */}
        {tab === "classes" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, gap: 10 }}>
              <div>
                <div style={{ fontSize: isMobile ? 18 : 20, fontWeight: 800 }}>Classes</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{classes.length} classes</div>
              </div>
              <Btn label={isMobile ? "+ Class" : "+ New Class"} onClick={() => setShowClassModal(true)} icon="🏫" />
            </div>
            {classes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: C.muted }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🏫</div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>No classes yet</div>
                <div style={{ fontSize: 12 }}>Create classes to organise your students</div>
              </div>
            ) : (
              <div className="class-grid">
                {classes.map(cls => {
                  const total   = students.filter(s => s.classId === cls.id).length;
                  const present = todayAttendance.filter(a => a.classId === cls.id).length;
                  const pct     = total ? Math.round(present / total * 100) : 0;
                  return (
                    <div key={cls.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18, position: "relative" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 15 }}>{cls.name}</div>
                          {cls.grade && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{cls.grade}</div>}
                        </div>
                        <button onClick={() => deleteClass(cls.id)} style={{ background: C.dangerDim, border: `1px solid ${C.danger}44`, color: C.danger, borderRadius: 6, padding: "3px 8px", cursor: "pointer", fontSize: 11, WebkitTapHighlightColor: "transparent" }}>✕</button>
                      </div>
                      <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 22, fontWeight: 800, color: C.accent }}>{total}</div>
                          <div style={{ fontSize: 10, color: C.muted }}>Students</div>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 22, fontWeight: 800, color: C.success }}>{present}</div>
                          <div style={{ fontSize: 10, color: C.muted }}>Present</div>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 22, fontWeight: 800, color: pct >= 75 ? C.success : pct >= 50 ? C.warn : C.danger }}>{pct}%</div>
                          <div style={{ fontSize: 10, color: C.muted }}>Rate</div>
                        </div>
                      </div>
                      <div style={{ height: 5, background: C.subtle, borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: pct >= 75 ? C.success : pct >= 50 ? C.warn : C.danger, borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══════════════ REPORTS ══════════════ */}
        {tab === "reports" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, gap: 10, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: isMobile ? 18 : 20, fontWeight: 800 }}>Reports</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{attendance.length} total records</div>
              </div>
              <Btn label="↓ CSV" onClick={exportReportCSV} color="ghost" />
            </div>

            {/* Filters */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: isMobile ? 14 : 16, marginBottom: 18 }}>
              <div className="report-filter-grid">
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>DATE</div>
                  <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} style={inpStyle} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>CLASS</div>
                  <select value={reportClass} onChange={e => setReportClass(e.target.value)} style={inpStyle}>
                    <option value="all">All Classes</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.grade}</option>)}
                  </select>
                </div>
                <div style={{ paddingBottom: 2, gridColumn: isMobile ? "1 / -1" : "auto" }}>
                  <span style={{ color: C.success, fontWeight: 800 }}>{reportAttendance.length}</span>
                  <span style={{ color: C.muted, fontSize: 12 }}> present · </span>
                  <span style={{ color: C.danger, fontWeight: 800 }}>{reportStudents.length - reportAttendance.length}</span>
                  <span style={{ color: C.muted, fontSize: 12 }}> absent</span>
                </div>
              </div>
            </div>

            {/* Report table */}
            <div className="report-table-wrap" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
              <table className="report-table">
                <thead>
                  <tr style={{ background: C.surface }}>
                    <th style={thStyle}>STUDENT</th>
                    <th style={{ ...thStyle }} className="col-id">ID</th>
                    <th style={thStyle}>CLASS</th>
                    <th style={thStyle}>STATUS</th>
                    <th style={thStyle}>TIME</th>
                    <th style={{ ...thStyle }} className="col-confidence">CONF.</th>
                  </tr>
                </thead>
                <tbody>
                  {reportStudents.length === 0 && (
                    <tr><td colSpan={6} style={{ padding: "40px 16px", textAlign: "center", color: C.muted, fontSize: 12 }}>No students found</td></tr>
                  )}
                  {reportStudents.map((s, i) => {
                    const rec     = reportAttendance.find(a => a.studentId === s.id);
                    const present = !!rec;
                    return (
                      <tr key={s.id} style={{ borderBottom: `1px solid ${C.border}`, background: i % 2 === 0 ? "transparent" : C.surface + "88" }}>
                        <td style={{ padding: "9px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {s.photo
                              ? <img src={s.photo} style={{ width: 26, height: 26, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                              : <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.subtle, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, flexShrink: 0 }}>👤</div>
                            }
                            <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{s.name} {s.surname}</span>
                          </div>
                        </td>
                        <td style={{ padding: "9px 14px", fontSize: 11, color: C.muted, fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap" }} className="col-id">{s.studentId || "—"}</td>
                        <td style={{ padding: "9px 14px", fontSize: 12, color: C.muted, whiteSpace: "nowrap" }}>{className(s.classId)}</td>
                        <td style={{ padding: "9px 14px" }}>
                          <Badge label={present ? "PRESENT" : "ABSENT"} color={present ? C.success : C.danger} />
                        </td>
                        <td style={{ padding: "9px 14px", fontSize: 12, color: present ? C.success : C.muted, whiteSpace: "nowrap" }}>{rec ? fmtTime(rec.time) : "—"}</td>
                        <td style={{ padding: "9px 14px", fontSize: 11, color: C.muted, fontFamily: "'DM Mono', monospace" }} className="col-confidence">{rec ? rec.confidence + "%" : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── MOBILE BOTTOM NAV ── */}
      <div className="mobile-bottom-nav">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, border: "none", background: "transparent", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 3, padding: "10px 0", color: tab === t.id ? C.accent : C.muted,
            fontFamily: "inherit", fontWeight: 700, fontSize: 9, letterSpacing: .5,
            borderTop: tab === t.id ? `2px solid ${C.accent}` : "2px solid transparent",
            WebkitTapHighlightColor: "transparent", touchAction: "manipulation",
            transition: "color .2s",
          }}>
            <span style={{ fontSize: 18 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* ══════════════ ENROLL MODAL ══════════════ */}
      {showEnroll && (
        <Modal title="Enroll New Student" onClose={() => { resetEnroll(); setShowEnroll(false); }}>
          {enrollStep === "done" ? (
            <div style={{ textAlign: "center", padding: "30px 0", color: C.success }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✓</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Enrolled Successfully!</div>
            </div>
          ) : enrollStep === "form" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="enroll-form-grid">
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>FIRST NAME *</div>
                  <input value={enrollName} onChange={e => setEnrollName(e.target.value)} placeholder="e.g. Amara" style={inpStyle} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>LAST NAME</div>
                  <input value={enrollSurname} onChange={e => setEnrollSurname(e.target.value)} placeholder="e.g. Okafor" style={inpStyle} />
                </div>
              </div>
              <div className="enroll-form-grid">
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>STUDENT ID</div>
                  <input value={enrollStudentId} onChange={e => setEnrollStudentId(e.target.value)} placeholder="e.g. STU-001" style={inpStyle} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>CLASS</div>
                  <select value={enrollClassId} onChange={e => setEnrollClassId(e.target.value)} style={inpStyle}>
                    <option value="">Unassigned</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.grade}</option>)}
                  </select>
                </div>
              </div>
              {!enrollName.trim() && <div style={{ fontSize: 11, color: C.warn }}>⚠ First name is required</div>}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Btn label="📷 Use Camera" onClick={() => { if (enrollName.trim()) { setEnrollStep("camera"); startEnrollCam(); } }} color="ghost" disabled={!enrollName.trim()} />
                <label style={{
                  background: C.accentDim, border: `1px solid ${C.accent}44`,
                  color: enrollName.trim() ? C.accent : C.muted,
                  padding: "10px 18px", borderRadius: 8,
                  cursor: enrollName.trim() ? "pointer" : "not-allowed",
                  fontWeight: 700, fontSize: 13, opacity: enrollName.trim() ? 1 : .5,
                  display: "inline-flex", alignItems: "center", gap: 6,
                  WebkitTapHighlightColor: "transparent",
                }}>
                  📁 Upload Photo
                  <input type="file" accept="image/*" capture="environment" onChange={e => {
                    const f = e.target.files[0]; if (!f || !enrollName.trim()) return;
                    const r = new FileReader(); r.onload = ev => { setEnrollPhoto(ev.target.result); setEnrollStep("preview"); }; r.readAsDataURL(f);
                  }} style={{ display: "none" }} disabled={!enrollName.trim()} />
                </label>
              </div>
            </div>
          ) : enrollStep === "camera" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: C.surface, aspectRatio: "4/3" }}>
                <video ref={enrollVideoRef} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} playsInline muted />
                {!enrollCamOn && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 12 }}>Starting camera…</div>}
                <CornerFrame color={C.accent} />
                <canvas ref={enrollCanvasRef} style={{ display: "none" }} />
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>Position face clearly. Ensure good lighting.</div>
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="📸 Capture" onClick={() => { const d = captureFrame(enrollVideoRef, enrollCanvasRef); if (d) { setEnrollPhoto(d); setEnrollStep("preview"); stopEnrollCam(); } }} full />
                <Btn label="Cancel" onClick={() => { stopEnrollCam(); setEnrollStep("form"); }} color="danger" />
              </div>
            </div>
          ) : (
            <div className="preview-row">
              <div style={{ borderRadius: 10, overflow: "hidden", width: 110, height: 110, flexShrink: 0, border: `2px solid ${C.success}55`, alignSelf: "flex-start" }}>
                <img src={enrollPhoto} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{enrollName} {enrollSurname}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{enrollClassId ? className(enrollClassId) : "Unassigned"} {enrollStudentId && `· ${enrollStudentId}`}</div>
                <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>Make sure the face is clearly visible before saving.</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Btn label="✓ Save Student" onClick={saveStudent} color="success" />
                  <Btn label="↺ Retake" onClick={() => { setEnrollPhoto(null); setEnrollStep("form"); }} color="ghost" />
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* ══════════════ CLASS MODAL ══════════════ */}
      {showClassModal && (
        <Modal title="Create New Class" onClose={() => setShowClassModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>CLASS NAME *</div>
              <input value={newClassName} onChange={e => setNewClassName(e.target.value)} placeholder="e.g. JSS 1A, Primary 4, Form 3B" style={inpStyle} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>GRADE / LEVEL (optional)</div>
              <input value={newClassGrade} onChange={e => setNewClassGrade(e.target.value)} placeholder="e.g. Junior Secondary, Grade 6" style={inpStyle} />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
              <Btn label="Cancel" onClick={() => setShowClassModal(false)} color="ghost" />
              <Btn label="Create Class" onClick={addClass} disabled={!newClassName.trim()} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TABLE HEADER STYLE ───────────────────────────────────────────────────────
const thStyle = {
  padding: "11px 14px", textAlign: "left", fontSize: 10, color: "#5a6480",
  letterSpacing: 1, fontWeight: 700, fontFamily: "'DM Mono', monospace",
  borderBottom: "1px solid #222840", whiteSpace: "nowrap",
};

// ─── EXTRACTED COMPONENTS ────────────────────────────────────────────────────
function ScanResultPanel({ scanResult, students, classes, className, fmtTime, C }) {
  return (
    <div style={{
      background: C.card, borderRadius: 14, padding: 18, minHeight: 160,
      border: `1px solid ${scanResult?.status === "success" ? C.success + "55" : scanResult?.status === "duplicate" ? C.warn + "55" : scanResult?.status === "error" ? C.danger + "55" : C.border}`,
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2, fontFamily: "'DM Mono', monospace" }}>SCAN RESULT</div>
      {!scanResult ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.muted, gap: 8, padding: "16px 0" }}>
          <div style={{ fontSize: 36 }}>◎</div>
          <div style={{ fontSize: 11, letterSpacing: 1 }}>AWAITING SCAN</div>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {scanResult.student?.photo
              ? <img src={scanResult.student.photo} style={{ width: 50, height: 50, borderRadius: "50%", objectFit: "cover", border: `2px solid ${scanResult.status === "success" ? C.success : C.warn}`, flexShrink: 0 }} />
              : <div style={{ width: 50, height: 50, borderRadius: "50%", background: C.subtle, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                  {scanResult.status === "no-face" ? "👤" : scanResult.status === "success" ? "✅" : "❓"}
                </div>
            }
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: scanResult.status === "success" ? C.success : scanResult.status === "duplicate" ? C.warn : scanResult.status === "error" ? C.danger : C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {scanResult.student ? `${scanResult.student.name} ${scanResult.student.surname}` : scanResult.status === "no-face" ? "No Face" : scanResult.status === "unknown" ? "Not Recognised" : "Error"}
              </div>
              {scanResult.student && <div style={{ fontSize: 11, color: C.muted }}>{className(scanResult.student.classId)}</div>}
            </div>
          </div>
          {scanResult.status === "success" && (
            <>
              <div style={{ background: C.successDim, border: `1px solid ${C.success}33`, borderRadius: 8, padding: "10px 14px" }}>
                <div style={{ fontSize: 9, color: C.muted, letterSpacing: 1, marginBottom: 5, fontFamily: "'DM Mono', monospace" }}>CONFIDENCE</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ flex: 1, height: 5, background: C.subtle, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${scanResult.confidence}%`, background: `linear-gradient(90deg,${C.success},${C.accent})`, borderRadius: 3, transition: "width 1s ease" }} />
                  </div>
                  <span style={{ fontSize: 13, color: C.success, fontWeight: 800 }}>{scanResult.confidence}%</span>
                </div>
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>✅ Marked <strong style={{ color: C.text }}>{scanResult.date}</strong> at <strong style={{ color: C.text }}>{fmtTime(scanResult.time)}</strong></div>
            </>
          )}
          {scanResult.status === "duplicate" && (
            <div style={{ padding: "10px 14px", background: C.warnDim, border: `1px solid ${C.warn}44`, borderRadius: 8, color: C.warn, fontSize: 12 }}>
              ⚠ Already marked present today
            </div>
          )}
          <div style={{ fontSize: 11, color: C.muted }}>{scanResult.message}</div>
        </>
      )}
    </div>
  );
}

function PresentList({ filteredStudents, presentTodayIds, className, C, compact }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: compact ? 14 : 16, flex: 1 }}>
      <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1.5, marginBottom: 10, fontFamily: "'DM Mono', monospace" }}>
        TODAY · {[...presentTodayIds].filter(id => filteredStudents.some(s => s.id === id)).length}/{filteredStudents.length} PRESENT
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: compact ? 200 : 300, overflowY: "auto" }}>
        {filteredStudents.map(s => {
          const p = presentTodayIds.has(s.id);
          return (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 7, background: p ? C.successDim : "transparent", border: `1px solid ${p ? C.success + "33" : C.border}` }}>
              {s.photo
                ? <img src={s.photo} style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                : <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.subtle, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, flexShrink: 0 }}>👤</div>
              }
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: p ? C.text : C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name} {s.surname}</div>
              </div>
              <span style={{ fontSize: 10, color: p ? C.success : C.muted, fontWeight: 700, flexShrink: 0 }}>{p ? "✓" : "—"}</span>
            </div>
          );
        })}
        {filteredStudents.length === 0 && <div style={{ color: C.muted, fontSize: 12, textAlign: "center", padding: 14 }}>No students</div>}
      </div>
    </div>
  );
}