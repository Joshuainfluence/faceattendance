// import { useState, useRef, useEffect, useCallback } from "react";

// const C = {
//   bg: "#0a0c10", surface: "#12151c", card: "#181c26", border: "#1f2535",
//   accent: "#00e5ff", accentDim: "#00e5ff18", success: "#00ff9d", successDim: "#00ff9d18",
//   danger: "#ff3b5c", dangerDim: "#ff3b5c18", warn: "#ffb300", warnDim: "#ffb30018",
//   text: "#e2e8f0", muted: "#64748b",
// };

// const fmt = (d) => d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
// const fmtDate = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// // ── Shared input style (used inline, not as a component defined inside App) ──
// const inpStyle = {
//   background: "#12151c", border: "1px solid #1f2535", color: "#e2e8f0",
//   padding: "9px 12px", borderRadius: 8, fontFamily: "'Courier New',monospace",
//   fontSize: 12, outline: "none", width: "100%", boxSizing: "border-box",
// };

// // ── Reusable styled button (safe to define outside App) ──
// function Btn({ label, onClick, disabled, danger, secondary, sm }) {
//   return (
//     <button onClick={onClick} disabled={disabled} style={{
//       background: disabled ? C.muted : danger ? C.dangerDim : secondary ? C.accentDim : `linear-gradient(135deg,${C.accent},#0070ff)`,
//       border: secondary ? `1px solid ${C.accent}44` : danger ? `1px solid ${C.danger}44` : "none",
//       color: disabled ? C.bg : secondary ? C.accent : danger ? C.danger : C.bg,
//       padding: sm ? "7px 16px" : "11px 22px", borderRadius: 8,
//       cursor: disabled ? "not-allowed" : "pointer",
//       fontFamily: "'Courier New',monospace", fontWeight: 700,
//       fontSize: sm ? 10 : 12, letterSpacing: 1, transition: "all .2s", flexShrink: 0,
//       boxShadow: (!disabled && !secondary && !danger) ? `0 0 20px ${C.accent}33` : "none",
//     }}>{label}</button>
//   );
// }

// function ScanLine({ active }) {
//   return (
//     <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", opacity: active ? 1 : 0, transition: "opacity .4s" }}>
//       <div style={{
//         position: "absolute", left: 0, right: 0, height: 2,
//         background: `linear-gradient(90deg,transparent,${C.accent},transparent)`,
//         boxShadow: `0 0 18px ${C.accent}`,
//         animation: active ? "scan 2.2s linear infinite" : "none",
//       }} />
//       <style>{`@keyframes scan{0%{top:0%}100%{top:100%}}`}</style>
//     </div>
//   );
// }

// function CornerFrame({ color = C.accent }) {
//   const s = (extra) => ({ position: "absolute", width: 20, height: 20, borderColor: color, borderStyle: "solid", ...extra });
//   return (<>
//     <div style={s({ top: 8, left: 8, borderWidth: "2px 0 0 2px" })} />
//     <div style={s({ top: 8, right: 8, borderWidth: "2px 2px 0 0" })} />
//     <div style={s({ bottom: 8, left: 8, borderWidth: "0 0 2px 2px" })} />
//     <div style={s({ bottom: 8, right: 8, borderWidth: "0 2px 2px 0" })} />
//   </>);
// }

// function Badge({ label, color, pulse }) {
//   return (
//     <span style={{
//       display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px",
//       borderRadius: 99, fontSize: 10, fontWeight: 700, letterSpacing: .8,
//       background: color + "22", color, border: `1px solid ${color}44`,
//     }}>
//       <span style={{
//         width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0,
//         animation: pulse ? "blink 1.2s ease-in-out infinite" : "none",
//         boxShadow: pulse ? `0 0 6px ${color}` : "none", display: "inline-block",
//       }} />
//       {label}
//       <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}`}</style>
//     </span>
//   );
// }

// function FaceCard({ member, present, onRemove }) {
//   return (
//     <div style={{
//       background: C.card, border: `1px solid ${present ? C.success + "55" : C.border}`,
//       borderRadius: 12, overflow: "hidden",
//       boxShadow: present ? `0 0 16px ${C.success}18` : "none",
//       position: "relative",
//     }}>
//       <div style={{ position: "relative", aspectRatio: "1", background: C.surface, overflow: "hidden" }}>
//         {member.photo ? (
//           <img src={member.photo} alt={member.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
//         ) : (
//           <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: C.muted }}>👤</div>
//         )}
//         {present && (
//           <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: `linear-gradient(transparent,${C.success}44)`, padding: "8px 6px 4px", textAlign: "center" }}>
//             <Badge label="PRESENT" color={C.success} />
//           </div>
//         )}
//         <CornerFrame color={present ? C.success : C.accent} />
//       </div>
//       <div style={{ padding: "10px 12px" }}>
//         <div style={{ fontSize: 12, fontWeight: 700, color: C.text, letterSpacing: .5 }}>{member.name}</div>
//         <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{member.role}</div>
//       </div>
//       {onRemove && (
//         <button onClick={onRemove} style={{ position: "absolute", top: 6, right: 6, background: C.dangerDim, border: `1px solid ${C.danger}44`, color: C.danger, borderRadius: 6, padding: "2px 7px", cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>✕</button>
//       )}
//     </div>
//   );
// }

// export default function App() {
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const enrollVideoRef = useRef(null);
//   const enrollCanvasRef = useRef(null);
//   const streamRef = useRef(null);
//   const enrollStreamRef = useRef(null);

//   const [tab, setTab] = useState("scan");
//   const [apiKey, setApiKey] = useState("");
//   const [showKey, setShowKey] = useState(false);
//   const [roster, setRoster] = useState([]);
//   const [log, setLog] = useState([]);

//   const [cameraOn, setCameraOn] = useState(false);
//   const [scanning, setScanning] = useState(false);
//   const [result, setResult] = useState(null);
//   const [camError, setCamError] = useState("");

//   const [enrollStep, setEnrollStep] = useState("form");
//   const [enrollName, setEnrollName] = useState("");
//   const [enrollRole, setEnrollRole] = useState("");
//   const [enrollPhoto, setEnrollPhoto] = useState(null);
//   const [enrollCamOn, setEnrollCamOn] = useState(false);
//   const [enrollCamError, setEnrollCamError] = useState("");

//   const today = new Date();
//   const markedToday = new Set(
//     log.filter(e => fmtDate(new Date(e.time)) === fmtDate(today)).map(e => e.memberId)
//   );

//   const startScanCam = useCallback(async () => {
//     setCamError("");
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } });
//       streamRef.current = stream;
//       if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
//       setCameraOn(true);
//     } catch { setCamError("Camera access denied or unavailable."); }
//   }, []);

//   const stopScanCam = useCallback(() => {
//     streamRef.current?.getTracks().forEach(t => t.stop());
//     setCameraOn(false); setScanning(false); setResult(null);
//   }, []);

//   const startEnrollCam = useCallback(async () => {
//     setEnrollCamError("");
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } });
//       enrollStreamRef.current = stream;
//       if (enrollVideoRef.current) { enrollVideoRef.current.srcObject = stream; await enrollVideoRef.current.play(); }
//       setEnrollCamOn(true);
//     } catch { setEnrollCamError("Camera access denied."); }
//   }, []);

//   const stopEnrollCam = useCallback(() => {
//     enrollStreamRef.current?.getTracks().forEach(t => t.stop());
//     setEnrollCamOn(false);
//   }, []);

//   useEffect(() => () => {
//     streamRef.current?.getTracks().forEach(t => t.stop());
//     enrollStreamRef.current?.getTracks().forEach(t => t.stop());
//   }, []);

//   const captureFromVideo = (vRef, cRef) => {
//     const v = vRef.current, c = cRef.current;
//     if (!v || !c) return null;
//     c.width = v.videoWidth || 640; c.height = v.videoHeight || 480;
//     c.getContext("2d").drawImage(v, 0, 0);
//     return c.toDataURL("image/jpeg", 0.85);
//   };

//   const captureEnrollPhoto = () => {
//     const dataUrl = captureFromVideo(enrollVideoRef, enrollCanvasRef);
//     if (dataUrl) { setEnrollPhoto(dataUrl); setEnrollStep("preview"); stopEnrollCam(); }
//   };

//   const handleFileUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onload = (ev) => { setEnrollPhoto(ev.target.result); setEnrollStep("preview"); };
//     reader.readAsDataURL(file);
//   };

//   const saveEnrollment = () => {
//     if (!enrollName.trim() || !enrollPhoto) return;
//     setRoster(prev => [...prev, {
//       id: Date.now(),
//       name: enrollName.trim(),
//       role: enrollRole.trim() || "Member",
//       photo: enrollPhoto,
//       enrolledAt: new Date().toISOString(),
//     }]);
//     setEnrollStep("done");
//     setTimeout(() => {
//       setEnrollStep("form"); setEnrollName(""); setEnrollRole(""); setEnrollPhoto(null);
//     }, 2000);
//   };

//   // FIX 2: Updated model to gemini-2.0-flash (stable & available on v1beta)
//   const identifyFace = async (liveB64) => {
//     if (roster.length === 0) return { detected: false, name: null, confidence: 0, message: "No enrolled members. Please enroll yourself first." };

//     const parts = [];
//     parts.push({ text: "ENROLLED MEMBER REFERENCE PHOTOS:" });
//     roster.forEach((m, i) => {
//       const b64 = m.photo.split(",")[1];
//       parts.push({ text: `Member ${i + 1}: ${m.name} (${m.role})` });
//       parts.push({ inline_data: { mime_type: "image/jpeg", data: b64 } });
//     });
//     parts.push({ text: "LIVE SCAN PHOTO (person checking in now):" });
//     parts.push({ inline_data: { mime_type: "image/jpeg", data: liveB64 } });
//     parts.push({
//       text: `
// You are a facial recognition attendance system.
// Compare the LIVE SCAN PHOTO against each ENROLLED MEMBER REFERENCE PHOTO.
// Respond ONLY with valid JSON — no markdown, no backticks, no explanation:
// {"detected":true/false,"name":"exact name or null","confidence":0-100,"message":"brief status"}
// Rules:
// - No face visible: detected=false, name=null, confidence=0
// - Face visible but no match: detected=true, name=null, confidence=0, message="Face not recognised"
// - Match found: detected=true, name="exact name", confidence=your confidence 0-100
// - Only match if genuinely confident it is the same person from the reference photo`
//     });

//     const resp = await fetch(
//       `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`,
//       { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts }] }) }
//     );
//     const data = await resp.json();
//     if (data.error) throw new Error(data.error.message);
//     const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
//     return JSON.parse(text.replace(/```json|```/g, "").trim());
//   };

//   const handleScan = async () => {
//     if (!cameraOn) { await startScanCam(); return; }
//     if (!apiKey) { setShowKey(true); return; }
//     if (roster.length === 0) {
//       setResult({ status: "error", message: "No enrolled members. Go to ROSTER tab and enroll yourself first." });
//       return;
//     }
//     setScanning(true); setResult(null);
//     try {
//       const dataUrl = captureFromVideo(videoRef, canvasRef);
//       if (!dataUrl) throw new Error("Could not capture frame");
//       const b64 = dataUrl.split(",")[1];
//       const json = await identifyFace(b64);
//       const now = new Date();
//       if (json.detected && json.name) {
//         const member = roster.find(m => m.name === json.name);
//         const entry = { id: Date.now(), memberId: member?.id, name: json.name, role: member?.role, photo: member?.photo, confidence: json.confidence, time: now.toISOString() };
//         setLog(prev => [entry, ...prev]);
//         setResult({ status: "success", ...entry, message: json.message || "Identity confirmed" });
//       } else {
//         setResult({ status: json.detected ? "unknown" : "no-face", message: json.message || (json.detected ? "Not recognised" : "No face detected"), confidence: 0, time: now.toISOString() });
//       }
//     } catch (e) {
//       setResult({ status: "error", message: "Error: " + e.message });
//     }
//     setScanning(false);
//   };

//   const tabBtn = (t, label) => (
//     <button onClick={() => setTab(t)} style={{
//       padding: "8px 20px", border: "none", cursor: "pointer", borderRadius: 6,
//       fontSize: 11, fontWeight: 700, letterSpacing: 1, fontFamily: "'Courier New',monospace",
//       background: tab === t ? C.accent : "transparent", color: tab === t ? C.bg : C.muted, transition: "all .2s",
//     }}>{label}</button>
//   );

//   return (
//     <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Courier New',monospace" }}>

//       {/* Header */}
//       <div style={{ borderBottom: `1px solid ${C.border}`, background: C.surface, padding: "13px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//         <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
//           <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg,${C.accent},#0070ff)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⬡</div>
//           <div>
//             <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 2, color: C.accent }}>FACETRACK</div>
//             <div style={{ fontSize: 9, color: C.muted, letterSpacing: 1 }}>AI ATTENDANCE · GEMINI VISION</div>
//           </div>
//         </div>
//         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//           <Badge label={cameraOn ? "CAMERA LIVE" : "CAMERA OFF"} color={cameraOn ? C.success : C.muted} pulse={cameraOn} />
//           <Badge label={apiKey ? "AI READY" : "NO API KEY"} color={apiKey ? C.accent : C.warn} pulse={!!apiKey} />
//           <button onClick={() => setShowKey(!showKey)} style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 10, letterSpacing: 1, fontFamily: "monospace" }}>
//             {apiKey ? "CHANGE KEY" : "SET KEY"}
//           </button>
//         </div>
//       </div>

//       {showKey && (
//         <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "10px 24px", display: "flex", gap: 10, alignItems: "center" }}>
//           <span style={{ fontSize: 10, color: C.muted, letterSpacing: 1, whiteSpace: "nowrap" }}>GEMINI API KEY:</span>
//           <input
//             type="password"
//             value={apiKey}
//             onChange={e => setApiKey(e.target.value)}
//             placeholder="AIza..."
//             style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, color: C.text, padding: "6px 12px", borderRadius: 6, fontFamily: "monospace", fontSize: 12, outline: "none" }}
//           />
//           <Btn label="SAVE" onClick={() => setShowKey(false)} sm />
//         </div>
//       )}

//       <div style={{ display: "flex", gap: 4, padding: "12px 24px 0", borderBottom: `1px solid ${C.border}` }}>
//         {tabBtn("scan", "◉ SCAN")}
//         {tabBtn("roster", `⊞ ROSTER (${roster.length})`)}
//         {tabBtn("log", `▤ LOG (${log.length})`)}
//       </div>

//       {/* SCAN TAB */}
//       {tab === "scan" && (
//         <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, padding: 24, maxWidth: 1050, margin: "0 auto" }}>
//           <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
//             <div style={{ position: "relative", borderRadius: 12, background: C.card, border: `1px solid ${C.border}`, overflow: "hidden", aspectRatio: "4/3", display: "flex", alignItems: "center", justifyContent: "center" }}>
//               <video ref={videoRef} style={{ width: "100%", height: "100%", objectFit: "cover", display: cameraOn ? "block" : "none", transform: "scaleX(-1)" }} playsInline muted />
//               {!cameraOn && (
//                 <div style={{ textAlign: "center", color: C.muted }}>
//                   <div style={{ fontSize: 52, marginBottom: 10 }}>◎</div>
//                   <div style={{ fontSize: 11, letterSpacing: 2 }}>CAMERA INACTIVE</div>
//                   <div style={{ fontSize: 10, marginTop: 4, color: C.muted + "99" }}>Click SCAN to activate</div>
//                 </div>
//               )}
//               <ScanLine active={scanning} />
//               <CornerFrame color={scanning ? C.warn : result?.status === "success" ? C.success : C.accent} />
//               {cameraOn && <div style={{ position: "absolute", bottom: 10, left: 10 }}><Badge label="LIVE" color={C.danger} pulse /></div>}
//               {scanning && (
//                 <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
//                   <div style={{ width: 72, height: 72, border: `2px solid ${C.accent}`, borderRadius: "50%", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
//                   <div style={{ fontSize: 10, letterSpacing: 2, color: C.accent }}>ANALYSING…</div>
//                   <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
//                 </div>
//               )}
//               <canvas ref={canvasRef} style={{ display: "none" }} />
//             </div>
//             <div style={{ display: "flex", gap: 10 }}>
//               <Btn label={!cameraOn ? "▶ START CAMERA" : scanning ? "⬡ SCANNING..." : "◉ SCAN FACE"} onClick={handleScan} disabled={scanning} />
//               {cameraOn && <Btn label="■ STOP" onClick={stopScanCam} danger />}
//             </div>
//             {camError && <div style={{ padding: "9px 14px", background: C.dangerDim, border: `1px solid ${C.danger}44`, borderRadius: 8, color: C.danger, fontSize: 11 }}>{camError}</div>}
//             {roster.length === 0 && (
//               <div style={{ padding: "12px 16px", background: C.warnDim, border: `1px solid ${C.warn}44`, borderRadius: 8, color: C.warn, fontSize: 11, lineHeight: 1.7 }}>
//                 ⚠ No enrolled members.<br />
//                 Go to <strong>ROSTER</strong> tab → click <strong>+ ENROLL</strong> → take your photo → save. Then come back to scan.
//               </div>
//             )}
//           </div>

//           <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
//             <div style={{
//               background: C.card, borderRadius: 12, padding: 18, minHeight: 200,
//               border: `1px solid ${result?.status === "success" ? C.success + "66" : result?.status === "error" ? C.danger + "66" : C.border}`,
//               boxShadow: result?.status === "success" ? `0 0 24px ${C.success}22` : "none",
//               display: "flex", flexDirection: "column", gap: 12,
//             }}>
//               <div style={{ fontSize: 9, letterSpacing: 2, color: C.muted }}>SCAN RESULT</div>
//               {!result ? (
//                 <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.muted, gap: 8 }}>
//                   <div style={{ fontSize: 36 }}>◎</div>
//                   <div style={{ fontSize: 10, letterSpacing: 1 }}>AWAITING SCAN</div>
//                 </div>
//               ) : (
//                 <>
//                   <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
//                     {result.photo
//                       ? <img src={result.photo} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.success}` }} />
//                       : <div style={{ width: 52, height: 52, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, background: result.status === "success" ? C.successDim : C.dangerDim, border: `1px solid ${result.status === "success" ? C.success : C.danger}44` }}>
//                         {result.status === "no-face" ? "👤" : result.status === "unknown" ? "❓" : "⚠"}
//                       </div>
//                     }
//                     <div>
//                       <div style={{ fontSize: 15, fontWeight: 700, color: result.status === "success" ? C.success : result.status === "error" ? C.danger : C.warn }}>
//                         {result.name || (result.status === "no-face" ? "No Face" : result.status === "unknown" ? "Not Recognised" : "Error")}
//                       </div>
//                       {result.role && <div style={{ fontSize: 10, color: C.muted }}>{result.role}</div>}
//                     </div>
//                   </div>
//                   {result.status === "success" && (
//                     <div style={{ background: C.successDim, border: `1px solid ${C.success}33`, borderRadius: 8, padding: "9px 12px" }}>
//                       <div style={{ fontSize: 9, color: C.muted, letterSpacing: 1, marginBottom: 5 }}>CONFIDENCE</div>
//                       <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
//                         <div style={{ flex: 1, height: 4, background: C.border, borderRadius: 2, overflow: "hidden" }}>
//                           <div style={{ height: "100%", width: `${result.confidence}%`, background: `linear-gradient(90deg,${C.success},${C.accent})`, borderRadius: 2, transition: "width 1s ease" }} />
//                         </div>
//                         <span style={{ fontSize: 12, color: C.success, fontWeight: 700 }}>{result.confidence}%</span>
//                       </div>
//                     </div>
//                   )}
//                   <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>{result.message}</div>
//                   {result.time && <div style={{ fontSize: 9, color: C.muted + "88", letterSpacing: 1 }}>{fmt(new Date(result.time))}</div>}
//                 </>
//               )}
//             </div>

//             <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, flex: 1 }}>
//               <div style={{ fontSize: 9, letterSpacing: 2, color: C.muted, marginBottom: 10 }}>TODAY · {markedToday.size}/{roster.length} PRESENT</div>
//               <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 280, overflowY: "auto" }}>
//                 {roster.length === 0 && <div style={{ fontSize: 11, color: C.muted, textAlign: "center", padding: "20px 0" }}>No members enrolled</div>}
//                 {roster.map(m => {
//                   const present = markedToday.has(m.id);
//                   return (
//                     <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 8px", borderRadius: 7, background: present ? C.successDim : "transparent", border: `1px solid ${present ? C.success + "33" : C.border}` }}>
//                       {m.photo
//                         ? <img src={m.photo} style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover", border: `1px solid ${present ? C.success : C.muted}55` }} />
//                         : <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.surface, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>👤</div>
//                       }
//                       <div style={{ flex: 1, fontSize: 11, color: present ? C.text : C.muted }}>{m.name}</div>
//                       <span style={{ fontSize: 9, color: present ? C.success : C.muted }}>{present ? "✓ IN" : "—"}</span>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ROSTER TAB */}
//       {tab === "roster" && (
//         <div style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
//           <div style={{ background: C.card, border: `1px solid ${C.accent}44`, borderRadius: 14, padding: 22, marginBottom: 24 }}>
//             <div style={{ fontSize: 11, color: C.accent, letterSpacing: 2, marginBottom: 16 }}>+ ENROLL NEW MEMBER</div>

//             {enrollStep === "done" ? (
//               <div style={{ textAlign: "center", padding: "20px 0", color: C.success }}>
//                 <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
//                 <div style={{ fontSize: 12, letterSpacing: 1 }}>ENROLLED SUCCESSFULLY</div>
//               </div>
//             ) : (
//               <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
//                 {enrollStep === "form" && (
//                   <>
//                     {/* FIX 1: Use plain <input> tags directly — NOT a sub-component defined inside App.
//                         Defining Inp inside App causes React to treat it as a new component type on every
//                         render, which unmounts/remounts the DOM node and drops focus after one keystroke. */}
//                     <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
//                       <input
//                         value={enrollName}
//                         onChange={e => setEnrollName(e.target.value)}
//                         placeholder="Full Name *"
//                         style={inpStyle}
//                       />
//                       <input
//                         value={enrollRole}
//                         onChange={e => setEnrollRole(e.target.value)}
//                         placeholder="Role / Department"
//                         style={inpStyle}
//                       />
//                     </div>
//                     {!enrollName.trim() && <div style={{ fontSize: 10, color: C.warn }}>⚠ Enter your name first before adding a photo.</div>}
//                     <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
//                       <Btn label="📷 USE CAMERA" onClick={() => { if (enrollName.trim()) { setEnrollStep("camera"); startEnrollCam(); } }} secondary disabled={!enrollName.trim()} />
//                       <label style={{ background: C.accentDim, border: `1px solid ${C.accent}44`, color: enrollName.trim() ? C.accent : C.muted, padding: "11px 22px", borderRadius: 8, cursor: enrollName.trim() ? "pointer" : "not-allowed", fontFamily: "monospace", fontWeight: 700, fontSize: 12, letterSpacing: 1, opacity: enrollName.trim() ? 1 : .5 }}>
//                         📁 UPLOAD PHOTO
//                         <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: "none" }} disabled={!enrollName.trim()} />
//                       </label>
//                     </div>
//                   </>
//                 )}

//                 {enrollStep === "camera" && (
//                   <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
//                     <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: C.surface, aspectRatio: "4/3", maxWidth: 420 }}>
//                       <video ref={enrollVideoRef} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} playsInline muted />
//                       {!enrollCamOn && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 12 }}>Starting camera…</div>}
//                       <CornerFrame color={C.accent} />
//                       <canvas ref={enrollCanvasRef} style={{ display: "none" }} />
//                     </div>
//                     {enrollCamError && <div style={{ color: C.danger, fontSize: 11 }}>{enrollCamError}</div>}
//                     <div style={{ fontSize: 10, color: C.muted }}>Position your face clearly in frame, ensure good lighting, then capture.</div>
//                     <div style={{ display: "flex", gap: 10 }}>
//                       <Btn label="📸 CAPTURE PHOTO" onClick={captureEnrollPhoto} />
//                       <Btn label="CANCEL" onClick={() => { stopEnrollCam(); setEnrollStep("form"); }} danger />
//                     </div>
//                   </div>
//                 )}

//                 {enrollStep === "preview" && (
//                   <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
//                     <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", width: 150, height: 150, flexShrink: 0, border: `2px solid ${C.success}55` }}>
//                       <img src={enrollPhoto} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
//                       <CornerFrame color={C.success} />
//                     </div>
//                     <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
//                       <div style={{ fontSize: 14, fontWeight: 700 }}>{enrollName}</div>
//                       <div style={{ fontSize: 11, color: C.muted }}>{enrollRole || "Member"}</div>
//                       <div style={{ fontSize: 10, color: C.muted, lineHeight: 1.6 }}>The AI will compare your live face against this photo during scans. Make sure your face is clearly visible.</div>
//                       <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
//                         <Btn label="✓ CONFIRM & SAVE" onClick={saveEnrollment} />
//                         <Btn label="↺ RETAKE" onClick={() => { setEnrollPhoto(null); setEnrollStep("form"); }} secondary />
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>

//           <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2, marginBottom: 14 }}>ENROLLED MEMBERS — {roster.length} registered</div>
//           {roster.length === 0 ? (
//             <div style={{ textAlign: "center", padding: "40px 0", color: C.muted }}>
//               <div style={{ fontSize: 32, marginBottom: 10 }}>👤</div>
//               <div style={{ fontSize: 11, letterSpacing: 1 }}>NO MEMBERS YET</div>
//               <div style={{ fontSize: 10, marginTop: 4 }}>Use the form above to enroll yourself</div>
//             </div>
//           ) : (
//             <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12 }}>
//               {roster.map(m => (
//                 <FaceCard key={m.id} member={m} present={markedToday.has(m.id)} onRemove={() => setRoster(prev => prev.filter(x => x.id !== m.id))} />
//               ))}
//             </div>
//           )}
//         </div>
//       )}

//       {/* LOG TAB */}
//       {tab === "log" && (
//         <div style={{ padding: 24, maxWidth: 800, margin: "0 auto" }}>
//           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
//             <div>
//               <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 2 }}>ATTENDANCE LOG</div>
//               <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{log.length} entries recorded</div>
//             </div>
//             {log.length > 0 && <Btn label="CLEAR LOG" onClick={() => setLog([])} danger sm />}
//           </div>
//           {log.length === 0 ? (
//             <div style={{ textAlign: "center", padding: "60px 0", color: C.muted }}>
//               <div style={{ fontSize: 32, marginBottom: 10 }}>▤</div>
//               <div style={{ fontSize: 11, letterSpacing: 1 }}>NO ENTRIES YET</div>
//             </div>
//           ) : (
//             <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
//               {log.map((entry, i) => (
//                 <div key={entry.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "11px 16px", display: "flex", alignItems: "center", gap: 14, animation: i === 0 ? "slideIn .3s ease" : "none" }}>
//                   <span style={{ fontSize: 10, color: C.muted, width: 28, textAlign: "right" }}>#{log.length - i}</span>
//                   {entry.photo
//                     ? <img src={entry.photo} style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.success}55` }} />
//                     : <div style={{ width: 38, height: 38, borderRadius: "50%", background: C.successDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👤</div>
//                   }
//                   <div style={{ flex: 1 }}>
//                     <div style={{ fontSize: 13, fontWeight: 700 }}>{entry.name}</div>
//                     <div style={{ fontSize: 10, color: C.muted }}>{entry.role}</div>
//                   </div>
//                   <div style={{ textAlign: "right" }}>
//                     <div style={{ fontSize: 12, color: C.success }}>{fmt(new Date(entry.time))}</div>
//                     <div style={{ fontSize: 9, color: C.muted }}>{fmtDate(new Date(entry.time))}</div>
//                   </div>
//                   <div style={{ fontSize: 10, color: C.accent, background: C.accentDim, border: `1px solid ${C.accent}33`, padding: "2px 8px", borderRadius: 99 }}>{entry.confidence}%</div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       )}

//       <style>{`
//         @keyframes slideIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
//         *{box-sizing:border-box;}
//         input::placeholder{color:#64748b;}
//         ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${C.surface}}::-webkit-scrollbar-thumb{background:${C.border};border-radius:4px}
//       `}</style>
//     </div>
//   );
// }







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

async function dbGetByIndex(store, index, value) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx  = db.transaction(store, "readonly");
    const req = tx.objectStore(store).index(index).getAll(value);
    req.onsuccess = () => res(req.result);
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

// ─── SHARED UI ───────────────────────────────────────────────────────────────
const inpStyle = {
  background: C.surface, border: `1px solid ${C.border}`, color: C.text,
  padding: "10px 14px", borderRadius: 8, fontFamily: "inherit",
  fontSize: 13, outline: "none", width: "100%", boxSizing: "border-box",
  transition: "border-color .2s",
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
      width: full ? "100%" : "auto", display: "inline-flex", alignItems: "center", gap: 6,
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
      background: color + "22", color, border: `1px solid ${color}44`,
    }}>
      {pulse && <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block", animation: "blink 1.2s ease-in-out infinite", boxShadow: `0 0 6px ${color}` }} />}
      {label}
    </span>
  );
}

function StatCard({ icon, label, value, color = C.accent, sub }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${color}18, transparent)`, borderRadius: "0 14px 0 80px" }} />
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color, letterSpacing: -1 }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color: color + "99", marginTop: 4 }}>{sub}</div>}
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
    <div style={{ position: "fixed", inset: 0, background: "#000a", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, maxWidth: 520, width: "100%", maxHeight: "90vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 20 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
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
    parts.push({ text: `Compare the live photo to each reference. Reply ONLY valid JSON:
{"detected":true/false,"studentId":"exact id or null","confidence":0-100,"message":"brief status"}
Rules: no face=detected false; face but no match=detected true, studentId null, confidence 0; match=detected true, studentId="the id string", confidence 0-100.` });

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

        // Check if already marked today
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
    { id: "dashboard", label: "Dashboard",  icon: "⊞" },
    { id: "scan",      label: "Scan",        icon: "◉" },
    { id: "students",  label: "Students",    icon: "👤" },
    { id: "classes",   label: "Classes",     icon: "🏫" },
    { id: "reports",   label: "Reports",     icon: "📊" },
  ];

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
        @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: ${C.muted}; }
        select option { background: ${C.card}; color: ${C.text}; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: ${C.surface}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
      `}</style>

      {/* ── TOAST ── */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 999,
          background: toast.type === "danger" ? C.dangerDim : toast.type === "warn" ? C.warnDim : C.successDim,
          border: `1px solid ${toast.type === "danger" ? C.danger : toast.type === "warn" ? C.warn : C.success}55`,
          color: toast.type === "danger" ? C.danger : toast.type === "warn" ? C.warn : C.success,
          padding: "12px 20px", borderRadius: 10, fontSize: 13, fontWeight: 600,
          animation: "slideUp .3s ease", maxWidth: 320, boxShadow: "0 8px 32px #0006",
        }}>{toast.msg}</div>
      )}

      {/* ── HEADER ── */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 58 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg,${C.accent},#2563eb)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: `0 0 16px ${C.accentGlow}` }}>⬡</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: .5, color: C.accent }}>SchoolTrack</div>
            <div style={{ fontSize: 9, color: C.muted, letterSpacing: 1.5, fontFamily: "'DM Mono', monospace" }}>AI ATTENDANCE SYSTEM</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Badge label={`${presentTodayIds.size} Present Today`} color={C.success} />
          <Badge label={apiKey ? "AI READY" : "NO API KEY"} color={apiKey ? C.accent : C.warn} pulse={!!apiKey} />
          <button onClick={() => setShowKeyBar(v => !v)} style={{ background: C.accentDim, border: `1px solid ${C.accent}33`, color: C.accent, padding: "5px 12px", borderRadius: 7, cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "inherit" }}>
            {apiKey ? "⚙ KEY" : "+ API KEY"}
          </button>
        </div>
      </div>

      {/* ── API KEY BAR ── */}
      {showKeyBar && (
        <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "10px 24px", display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 11, color: C.muted, whiteSpace: "nowrap", fontFamily: "'DM Mono', monospace" }}>GEMINI API KEY:</span>
          <input type="password" value={apiKey} onChange={e => saveApiKey(e.target.value)}
            placeholder="AIza... (saved automatically to browser)" style={{ ...inpStyle, flex: 1 }} />
          <Btn label="✓ Done" onClick={() => setShowKeyBar(false)} sm />
        </div>
      )}

      {/* ── NAV TABS ── */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 24px", display: "flex", gap: 2 }}>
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

      <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>

        {/* ══════════════ DASHBOARD ══════════════ */}
        {tab === "dashboard" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -.3 }}>Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"} 👋</div>
              <div style={{ color: C.muted, marginTop: 4 }}>{fmtDate(new Date())} · {classes.length} classes · {students.length} students enrolled</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
              <StatCard icon="👥" label="Total Students" value={students.length} color={C.accent} />
              <StatCard icon="✅" label="Present Today" value={presentTodayIds.size} color={C.success} sub={`${students.length ? Math.round(presentTodayIds.size / students.length * 100) : 0}% attendance rate`} />
              <StatCard icon="❌" label="Absent Today" value={students.length - presentTodayIds.size} color={C.danger} />
              <StatCard icon="🏫" label="Classes" value={classes.length} color={C.purple} />
            </div>

            {/* Class-wise today */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ fontWeight: 700 }}>Today's Attendance by Class</div>
                  <Btn label="Export CSV" onClick={exportTodayCSV} sm color="ghost" icon="↓" />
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
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                <div style={{ fontWeight: 700, marginBottom: 16 }}>Recent Check-ins</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 300, overflowY: "auto" }}>
                  {todayAttendance.length === 0 && <div style={{ color: C.muted, fontSize: 12, textAlign: "center", padding: "20px 0" }}>No check-ins today yet</div>}
                  {[...todayAttendance].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 20).map((rec, i) => {
                    const stu = students.find(s => s.id === rec.studentId);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: C.surface, borderRadius: 8, animation: i === 0 ? "slideUp .3s ease" : "none" }}>
                        {stu?.photo
                          ? <img src={stu.photo} style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.success}44` }} />
                          : <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.successDim, display: "flex", alignItems: "center", justifyContent: "center" }}>👤</div>
                        }
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{rec.studentName}</div>
                          <div style={{ fontSize: 10, color: C.muted }}>{className(rec.classId)}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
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
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, animation: "fadeIn .3s ease" }}>
            <div>
              {/* Class filter */}
              <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
                <span style={{ fontSize: 12, color: C.muted, whiteSpace: "nowrap" }}>Scanning class:</span>
                <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} style={{ ...inpStyle, width: "auto", flex: 1 }}>
                  <option value="all">All Students</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.grade}</option>)}
                </select>
              </div>

              {/* Camera */}
              <div style={{ position: "relative", borderRadius: 14, background: C.card, border: `1px solid ${scanning ? C.warn : scanResult?.status === "success" ? C.success : C.border}`, overflow: "hidden", aspectRatio: "4/3", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: scanResult?.status === "success" ? `0 0 32px ${C.success}22` : "none" }}>
                <video ref={videoRef} style={{ width: "100%", height: "100%", objectFit: "cover", display: cameraOn ? "block" : "none", transform: "scaleX(-1)" }} playsInline muted />
                {!cameraOn && (
                  <div style={{ textAlign: "center", color: C.muted }}>
                    <div style={{ fontSize: 56, marginBottom: 12 }}>◎</div>
                    <div style={{ fontSize: 12, letterSpacing: 2 }}>CAMERA INACTIVE</div>
                    <div style={{ fontSize: 11, marginTop: 6, color: C.muted + "88" }}>Click Scan to activate</div>
                  </div>
                )}
                <ScanLine active={scanning} />
                <CornerFrame color={scanning ? C.warn : scanResult?.status === "success" ? C.success : C.accent} />
                {cameraOn && <div style={{ position: "absolute", bottom: 12, left: 12 }}><Badge label="LIVE" color={C.danger} pulse /></div>}
                {scanning && (
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 64, height: 64, border: `2px solid ${C.accent}`, borderRadius: "50%", borderTopColor: "transparent", animation: "scan 1s linear infinite" }} />
                    <div style={{ fontSize: 11, letterSpacing: 2, color: C.accent, fontFamily: "'DM Mono', monospace" }}>ANALYSING…</div>
                  </div>
                )}
                <canvas ref={canvasRef} style={{ display: "none" }} />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <Btn label={!cameraOn ? "▶ Start Camera" : scanning ? "⬡ Scanning..." : "◉ Scan Face"} onClick={handleScan} disabled={scanning} full />
                {cameraOn && <Btn label="■ Stop" onClick={stopScanCam} color="danger" />}
              </div>
              {camError && <div style={{ marginTop: 10, padding: "10px 14px", background: C.dangerDim, border: `1px solid ${C.danger}44`, borderRadius: 8, color: C.danger, fontSize: 12 }}>{camError}</div>}
              {students.length === 0 && (
                <div style={{ marginTop: 12, padding: "12px 16px", background: C.warnDim, border: `1px solid ${C.warn}44`, borderRadius: 8, color: C.warn, fontSize: 12, lineHeight: 1.7 }}>
                  ⚠ No students enrolled. Go to the <strong>Students</strong> tab to add students first.
                </div>
              )}
            </div>

            {/* Result panel */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{
                background: C.card, borderRadius: 14, padding: 20, minHeight: 220,
                border: `1px solid ${scanResult?.status === "success" ? C.success + "55" : scanResult?.status === "duplicate" ? C.warn + "55" : scanResult?.status === "error" ? C.danger + "55" : C.border}`,
                display: "flex", flexDirection: "column", gap: 12,
              }}>
                <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2, fontFamily: "'DM Mono', monospace" }}>SCAN RESULT</div>
                {!scanResult ? (
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.muted, gap: 10, padding: "20px 0" }}>
                    <div style={{ fontSize: 42 }}>◎</div>
                    <div style={{ fontSize: 11, letterSpacing: 1 }}>AWAITING SCAN</div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      {scanResult.student?.photo
                        ? <img src={scanResult.student.photo} style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", border: `2px solid ${scanResult.status === "success" ? C.success : C.warn}` }} />
                        : <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.subtle, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                            {scanResult.status === "no-face" ? "👤" : scanResult.status === "success" ? "✅" : "❓"}
                          </div>
                      }
                      <div>
                        <div style={{ fontSize: 17, fontWeight: 800, color: scanResult.status === "success" ? C.success : scanResult.status === "duplicate" ? C.warn : scanResult.status === "error" ? C.danger : C.text }}>
                          {scanResult.student ? `${scanResult.student.name} ${scanResult.student.surname}` : scanResult.status === "no-face" ? "No Face" : scanResult.status === "unknown" ? "Not Recognised" : "Error"}
                        </div>
                        {scanResult.student && <div style={{ fontSize: 11, color: C.muted }}>{className(scanResult.student.classId)} · ID: {scanResult.student.studentId || "—"}</div>}
                      </div>
                    </div>
                    {scanResult.status === "success" && (
                      <>
                        <div style={{ background: C.successDim, border: `1px solid ${C.success}33`, borderRadius: 8, padding: "10px 14px" }}>
                          <div style={{ fontSize: 9, color: C.muted, letterSpacing: 1, marginBottom: 6, fontFamily: "'DM Mono', monospace" }}>CONFIDENCE</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ flex: 1, height: 5, background: C.subtle, borderRadius: 3, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${scanResult.confidence}%`, background: `linear-gradient(90deg,${C.success},${C.accent})`, borderRadius: 3, transition: "width 1s ease" }} />
                            </div>
                            <span style={{ fontSize: 14, color: C.success, fontWeight: 800 }}>{scanResult.confidence}%</span>
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: C.muted }}>✅ Attendance marked for <strong style={{ color: C.text }}>{scanResult.date}</strong> at <strong style={{ color: C.text }}>{fmtTime(scanResult.time)}</strong></div>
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

              {/* Today's present list */}
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 16, flex: 1 }}>
                <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1.5, marginBottom: 12, fontFamily: "'DM Mono', monospace" }}>
                  TODAY · {presentTodayIds.size}/{filteredStudents.length} PRESENT
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 320, overflowY: "auto" }}>
                  {filteredStudents.map(s => {
                    const p = presentTodayIds.has(s.id);
                    return (
                      <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 7, background: p ? C.successDim : "transparent", border: `1px solid ${p ? C.success + "33" : C.border}` }}>
                        {s.photo
                          ? <img src={s.photo} style={{ width: 26, height: 26, borderRadius: "50%", objectFit: "cover" }} />
                          : <div style={{ width: 26, height: 26, borderRadius: "50%", background: C.subtle, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>👤</div>
                        }
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: p ? C.text : C.muted }}>{s.name} {s.surname}</div>
                        </div>
                        <span style={{ fontSize: 10, color: p ? C.success : C.muted, fontWeight: 700 }}>{p ? "✓ IN" : "—"}</span>
                      </div>
                    );
                  })}
                  {filteredStudents.length === 0 && <div style={{ color: C.muted, fontSize: 12, textAlign: "center", padding: 16 }}>No students in this class</div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════ STUDENTS ══════════════ */}
        {tab === "students" && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>Students</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{students.length} enrolled</div>
              </div>
              <Btn label="+ Enroll Student" onClick={() => { resetEnroll(); setShowEnroll(true); }} icon="👤" />
            </div>

            {/* Filter by class */}
            <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
              {["all", ...classes.map(c => c.id)].map(id => (
                <button key={id} onClick={() => setSelectedClass(id)} style={{
                  padding: "6px 14px", borderRadius: 20, border: `1px solid ${selectedClass === id ? C.accent : C.border}`,
                  background: selectedClass === id ? C.accentDim : "transparent",
                  color: selectedClass === id ? C.accent : C.muted,
                  cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
                }}>
                  {id === "all" ? "All Classes" : className(id)}
                </button>
              ))}
            </div>

            {filteredStudents.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: C.muted }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>No students yet</div>
                <div style={{ fontSize: 12 }}>Click "+ Enroll Student" to add students</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
                {filteredStudents.map(s => {
                  const present = presentTodayIds.has(s.id);
                  const cls     = classes.find(c => c.id === s.classId);
                  return (
                    <div key={s.id} style={{ background: C.card, border: `1px solid ${present ? C.success + "44" : C.border}`, borderRadius: 14, overflow: "hidden", position: "relative", boxShadow: present ? `0 0 16px ${C.success}18` : "none" }}>
                      <div style={{ position: "relative", aspectRatio: "1", background: C.surface }}>
                        {s.photo
                          ? <img src={s.photo} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, color: C.muted }}>👤</div>
                        }
                        {present && (
                          <div style={{ position: "absolute", top: 8, right: 8 }}>
                            <Badge label="PRESENT" color={C.success} />
                          </div>
                        )}
                      </div>
                      <div style={{ padding: "12px 14px" }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{s.name} {s.surname}</div>
                        <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{cls ? `${cls.name} ${cls.grade || ""}` : "Unassigned"}</div>
                        {s.studentId && <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono', monospace", marginTop: 2 }}>ID: {s.studentId}</div>}
                      </div>
                      <button onClick={() => deleteStudent(s.id)} style={{ position: "absolute", top: 8, left: 8, background: C.dangerDim, border: `1px solid ${C.danger}44`, color: C.danger, borderRadius: 6, padding: "2px 7px", cursor: "pointer", fontSize: 11 }}>✕</button>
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>Classes</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{classes.length} classes</div>
              </div>
              <Btn label="+ New Class" onClick={() => setShowClassModal(true)} icon="🏫" />
            </div>
            {classes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: C.muted }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🏫</div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>No classes yet</div>
                <div style={{ fontSize: 12 }}>Create classes to organise your students</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                {classes.map(cls => {
                  const total   = students.filter(s => s.classId === cls.id).length;
                  const present = todayAttendance.filter(a => a.classId === cls.id).length;
                  const pct     = total ? Math.round(present / total * 100) : 0;
                  return (
                    <div key={cls.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20, position: "relative" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 16 }}>{cls.name}</div>
                          {cls.grade && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{cls.grade}</div>}
                        </div>
                        <button onClick={() => deleteClass(cls.id)} style={{ background: C.dangerDim, border: `1px solid ${C.danger}44`, color: C.danger, borderRadius: 6, padding: "3px 8px", cursor: "pointer", fontSize: 11 }}>✕</button>
                      </div>
                      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>Attendance Reports</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{attendance.length} total records in database</div>
              </div>
              <Btn label="↓ Export CSV" onClick={exportReportCSV} color="ghost" icon="↓" />
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>DATE</div>
                <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} style={inpStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>CLASS</div>
                <select value={reportClass} onChange={e => setReportClass(e.target.value)} style={inpStyle}>
                  <option value="all">All Classes</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.grade}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <div style={{ fontSize: 13, color: C.muted, paddingBottom: 6 }}>
                  <span style={{ color: C.success, fontWeight: 800 }}>{reportAttendance.length}</span> present · <span style={{ color: C.danger, fontWeight: 800 }}>{reportStudents.length - reportAttendance.length}</span> absent
                </div>
              </div>
            </div>

            {/* Report table */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: C.surface }}>
                    {["Student", "ID", "Class", "Status", "Time", "Confidence"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 10, color: C.muted, letterSpacing: 1, fontWeight: 700, fontFamily: "'DM Mono', monospace", borderBottom: `1px solid ${C.border}` }}>{h.toUpperCase()}</th>
                    ))}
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
                        <td style={{ padding: "10px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {s.photo
                              ? <img src={s.photo} style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover" }} />
                              : <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.subtle, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>👤</div>
                            }
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{s.name} {s.surname}</span>
                          </div>
                        </td>
                        <td style={{ padding: "10px 16px", fontSize: 12, color: C.muted, fontFamily: "'DM Mono', monospace" }}>{s.studentId || "—"}</td>
                        <td style={{ padding: "10px 16px", fontSize: 12, color: C.muted }}>{className(s.classId)}</td>
                        <td style={{ padding: "10px 16px" }}>
                          <Badge label={present ? "PRESENT" : "ABSENT"} color={present ? C.success : C.danger} />
                        </td>
                        <td style={{ padding: "10px 16px", fontSize: 12, color: present ? C.success : C.muted }}>{rec ? fmtTime(rec.time) : "—"}</td>
                        <td style={{ padding: "10px 16px", fontSize: 12, color: C.muted, fontFamily: "'DM Mono', monospace" }}>{rec ? rec.confidence + "%" : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>FIRST NAME *</div>
                  <input value={enrollName} onChange={e => setEnrollName(e.target.value)} placeholder="e.g. Amara" style={inpStyle} />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 5 }}>LAST NAME</div>
                  <input value={enrollSurname} onChange={e => setEnrollSurname(e.target.value)} placeholder="e.g. Okafor" style={inpStyle} />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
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
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="📷 Use Camera" onClick={() => { if (enrollName.trim()) { setEnrollStep("camera"); startEnrollCam(); } }} color="ghost" disabled={!enrollName.trim()} />
                <label style={{ background: C.accentDim, border: `1px solid ${C.accent}44`, color: enrollName.trim() ? C.accent : C.muted, padding: "10px 18px", borderRadius: 8, cursor: enrollName.trim() ? "pointer" : "not-allowed", fontWeight: 700, fontSize: 13, opacity: enrollName.trim() ? 1 : .5, display: "inline-flex", alignItems: "center", gap: 6 }}>
                  📁 Upload Photo
                  <input type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (!f || !enrollName.trim()) return; const r = new FileReader(); r.onload = ev => { setEnrollPhoto(ev.target.result); setEnrollStep("preview"); }; r.readAsDataURL(f); }} style={{ display: "none" }} disabled={!enrollName.trim()} />
                </label>
              </div>
            </div>
          ) : enrollStep === "camera" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: C.surface, aspectRatio: "4/3" }}>
                <video ref={enrollVideoRef} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} playsInline muted />
                {!enrollCamOn && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted }}>Starting camera…</div>}
                <CornerFrame color={C.accent} />
                <canvas ref={enrollCanvasRef} style={{ display: "none" }} />
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>Position face clearly. Ensure good lighting.</div>
              <div style={{ display: "flex", gap: 10 }}>
                <Btn label="📸 Capture" onClick={() => { const d = captureFrame(enrollVideoRef, enrollCanvasRef); if (d) { setEnrollPhoto(d); setEnrollStep("preview"); stopEnrollCam(); } }} />
                <Btn label="Cancel" onClick={() => { stopEnrollCam(); setEnrollStep("form"); }} color="danger" />
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
              <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", width: 130, height: 130, flexShrink: 0, border: `2px solid ${C.success}55` }}>
                <img src={enrollPhoto} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{enrollName} {enrollSurname}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{enrollClassId ? className(enrollClassId) : "Unassigned"} {enrollStudentId && `· ${enrollStudentId}`}</div>
                <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>Make sure the face is clearly visible before saving.</div>
                <div style={{ display: "flex", gap: 8 }}>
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
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn label="Cancel" onClick={() => setShowClassModal(false)} color="ghost" />
              <Btn label="Create Class" onClick={addClass} disabled={!newClassName.trim()} />
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}