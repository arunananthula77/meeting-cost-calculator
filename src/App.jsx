import { useState, useEffect, useRef } from "react";

const CURRENCY = "₹";
const EXPENSIVE_THRESHOLD = 5000;
const PART_TIME_THRESHOLD = 500;

const ROLES = [
  { label: "Junior Dev", hourly: 800 },
  { label: "Senior Dev", hourly: 1500 },
  { label: "Designer", hourly: 1000 },
  { label: "Manager", hourly: 2000 },
  { label: "Executive", hourly: 4000 },
  { label: "Custom", hourly: 0 },
];

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

export default function MeetingCostCalculator() {
  const [people, setPeople] = useState([]);
  const [name, setName] = useState("");
  const [roleIdx, setRoleIdx] = useState(0);
  const [customRate, setCustomRate] = useState("");
  const [duration, setDuration] = useState(60);
  const [agenda, setAgenda] = useState("");
  const [worthResult, setWorthResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("calculator");
  const costRef = useRef(null);
  const prevCost = useRef(0);

  const hourlyRate =
    ROLES[roleIdx].label === "Custom"
      ? parseFloat(customRate) || 0
      : ROLES[roleIdx].hourly;

  const totalCostPerMin = people.reduce((sum, p) => sum + p.hourly / 60, 0);
  const totalCost = totalCostPerMin * duration;

  useEffect(() => {
    if (costRef.current && totalCost !== prevCost.current) {
      costRef.current.classList.remove("pulse");
      void costRef.current.offsetWidth;
      costRef.current.classList.add("pulse");
      prevCost.current = totalCost;
    }
  }, [totalCost]);

  function addPerson() {
    if (!name.trim()) return;
    setPeople([...people, { id: generateId(), name: name.trim(), hourly: hourlyRate, role: ROLES[roleIdx].label }]);
    setName("");
    setCustomRate("");
    setSaved(false);
    setWorthResult(null);
  }

  function removePerson(id) {
    setPeople(people.filter((p) => p.id !== id));
    setSaved(false);
    setWorthResult(null);
  }

  function evaluateWorth() {
    if (!agenda.trim()) {
      setWorthResult({ verdict: "unclear", message: "Please enter an agenda to evaluate." });
      return;
    }
    const words = agenda.trim().split(/\s+/).length;
    const isVague = words < 4 || /^(sync|catch.?up|update|check.?in|discuss)$/i.test(agenda.trim());
    const isExpensive = totalCost >= EXPENSIVE_THRESHOLD;
    const hasDecision = /decid|approv|review|align|launch|sign|finalize/i.test(agenda);
    const hasAction = /plan|strategy|problem|solv|design|build|creat/i.test(agenda);

    let verdict, message, color;

    if (totalCost === 0) {
      verdict = "neutral";
      message = "Add people to the meeting first to evaluate worth.";
      color = "#94a3b8";
    } else if (isVague && isExpensive) {
      verdict = "skip";
      message = `⚠️ ${CURRENCY}${totalCost.toFixed(0)} for a vague agenda like "${agenda}"? Send an async message instead. This meeting is NOT worth it.`;
      color = "#ef4444";
    } else if (isExpensive && !hasDecision && !hasAction) {
      verdict = "reconsider";
      message = `💸 This costs ${CURRENCY}${totalCost.toFixed(0)} but the agenda lacks a clear decision or action. Consider trimming attendees or going async.`;
      color = "#f97316";
    } else if (hasDecision || hasAction) {
      verdict = "worth";
      message = `✅ Good agenda with a clear purpose. At ${CURRENCY}${totalCost.toFixed(0)}, this meeting ${isExpensive ? "is pricey but" : ""} appears justified.`;
      color = "#22c55e";
    } else {
      verdict = "maybe";
      message = `🤔 This might be better as a written update. Meeting cost: ${CURRENCY}${totalCost.toFixed(0)}. Sharpen the agenda and confirm who really needs to attend.`;
      color = "#eab308";
    }

    setWorthResult({ verdict, message, color });
  }

  function saveMeeting() {
    if (people.length === 0) return;
    const entry = {
      id: generateId(),
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      people: people.map((p) => p.name).join(", "),
      count: people.length,
      duration,
      cost: totalCost,
      agenda: agenda || "No agenda provided",
      verdict: worthResult?.verdict || "not evaluated",
    };
    setHistory([entry, ...history]);
    setSaved(true);
  }

  const isTooExpensive = totalCost >= EXPENSIVE_THRESHOLD;

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f1a", fontFamily: "'DM Mono', monospace", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0f0f1a; }
        .pulse { animation: pulse 0.4s ease; }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.08); color: #fbbf24; }
          100% { transform: scale(1); }
        }
        .slide-in { animation: slideIn 0.25s ease; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tab-btn {
          background: none; border: none; cursor: pointer;
          padding: 10px 20px; font-family: 'DM Mono', monospace;
          font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;
          color: #64748b; border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }
        .tab-btn.active { color: #fbbf24; border-bottom-color: #fbbf24; }
        .tab-btn:hover { color: #e2e8f0; }
        input, select {
          background: #1e1e30; border: 1px solid #2d2d45;
          color: #e2e8f0; padding: 10px 12px; border-radius: 6px;
          font-family: 'DM Mono', monospace; font-size: 13px;
          outline: none; width: 100%; transition: border 0.2s;
        }
        input:focus, select:focus { border-color: #fbbf24; }
        select option { background: #1e1e30; }
        .btn {
          border: none; border-radius: 6px; cursor: pointer;
          font-family: 'DM Mono', monospace; font-weight: 500;
          letter-spacing: 0.05em; transition: all 0.2s;
        }
        .btn-primary {
          background: #fbbf24; color: #0f0f1a;
          padding: 10px 20px; font-size: 13px;
        }
        .btn-primary:hover { background: #f59e0b; transform: translateY(-1px); }
        .btn-danger {
          background: #1e1e30; color: #ef4444; border: 1px solid #2d2d45;
          padding: 6px 12px; font-size: 11px;
        }
        .btn-danger:hover { background: #2d1a1a; border-color: #ef4444; }
        .btn-outline {
          background: transparent; color: #fbbf24; border: 1px solid #fbbf24;
          padding: 10px 20px; font-size: 13px;
        }
        .btn-outline:hover { background: #fbbf2422; }
        .card {
          background: #16162a; border: 1px solid #2d2d45;
          border-radius: 12px; padding: 20px;
        }
        .person-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 14px; background: #1e1e30; border-radius: 8px;
          border: 1px solid #2d2d45; margin-bottom: 8px;
        }
        .meter-bar {
          height: 4px; background: #2d2d45; border-radius: 2px; margin-top: 8px;
          overflow: hidden;
        }
        .meter-fill {
          height: 100%; border-radius: 2px; transition: width 0.5s ease, background 0.3s;
        }
        .history-row {
          padding: 14px; background: #1e1e30; border-radius: 8px;
          border: 1px solid #2d2d45; margin-bottom: 10px;
        }
        .badge {
          display: inline-block; padding: 2px 8px; border-radius: 4px;
          font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em;
        }
        .ticker {
          font-family: 'Syne', sans-serif; font-size: 52px; font-weight: 800;
          letter-spacing: -2px; line-height: 1;
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0f0f1a; }
        ::-webkit-scrollbar-thumb { background: #2d2d45; border-radius: 2px; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #2d2d45", padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 36, height: 36, background: "#fbbf24", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>💰</div>
        <div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: "-0.5px" }}>MeetCost</div>
          <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase" }}>Meeting Cost Calculator</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: "1px solid #2d2d45", display: "flex", padding: "0 24px" }}>
        {["calculator", "worth it?", "history"].map((tab) => (
          <button key={tab} className={`tab-btn ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px" }}>

        {/* ===== PART A: Calculator ===== */}
        {activeTab === "calculator" && (
          <div>
            {/* Live Cost Display */}
            <div className="card" style={{ marginBottom: 20, textAlign: "center", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 0%, #fbbf2408, transparent 70%)", pointerEvents: "none" }} />
              <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8 }}>Total Meeting Cost</div>
              <div ref={costRef} className="ticker" style={{ color: isTooExpensive ? "#ef4444" : "#fbbf24" }}>
                {CURRENCY}{totalCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
              </div>
              {isTooExpensive && (
                <div style={{ marginTop: 8, fontSize: 11, color: "#ef4444", letterSpacing: "0.1em" }}>⚠ EXCEEDS BUDGET THRESHOLD</div>
              )}
              <div className="meter-bar" style={{ marginTop: 16 }}>
                <div className="meter-fill" style={{
                  width: `${Math.min((totalCost / EXPENSIVE_THRESHOLD) * 100, 100)}%`,
                  background: isTooExpensive ? "#ef4444" : totalCost > EXPENSIVE_THRESHOLD * 0.6 ? "#f97316" : "#22c55e"
                }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#475569", marginTop: 4 }}>
                <span>{CURRENCY}0</span><span>{CURRENCY}{EXPENSIVE_THRESHOLD.toLocaleString("en-IN")} limit</span>
              </div>
            </div>

            {/* Duration */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Meeting Duration</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input
                  type="range" min={5} max={240} step={5} value={duration}
                  onChange={(e) => { setDuration(Number(e.target.value)); setSaved(false); setWorthResult(null); }}
                  style={{ flex: 1, background: "none", border: "none", padding: 0, cursor: "pointer", accentColor: "#fbbf24" }}
                />
                <div style={{ minWidth: 80, textAlign: "right" }}>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 24, color: "#fbbf24" }}>{duration}</span>
                  <span style={{ fontSize: 11, color: "#64748b", marginLeft: 4 }}>min</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                {[15, 30, 45, 60, 90, 120].map((d) => (
                  <button key={d} onClick={() => { setDuration(d); setSaved(false); }} className="btn"
                    style={{ padding: "4px 10px", fontSize: 11, background: duration === d ? "#fbbf24" : "#1e1e30", color: duration === d ? "#0f0f1a" : "#94a3b8", border: "1px solid #2d2d45", borderRadius: 4 }}>
                    {d}m
                  </button>
                ))}
              </div>
            </div>

            {/* Add Person */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Add Attendee</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPerson()} />
                <select value={roleIdx} onChange={(e) => setRoleIdx(Number(e.target.value))}>
                  {ROLES.map((r, i) => (
                    <option key={i} value={i}>{r.label}{r.hourly ? ` — ${CURRENCY}${r.hourly}/hr` : ""}</option>
                  ))}
                </select>
              </div>
              {ROLES[roleIdx].label === "Custom" && (
                <div style={{ marginBottom: 8 }}>
                  <input type="number" placeholder={`Hourly rate in ${CURRENCY}`} value={customRate} onChange={(e) => setCustomRate(e.target.value)} />
                </div>
              )}
              <button className="btn btn-primary" onClick={addPerson} style={{ width: "100%" }}>
                + Add to Meeting
              </button>
            </div>

            {/* People List */}
            {people.length > 0 && (
              <div className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    Attendees ({people.length})
                  </div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>
                    {CURRENCY}{totalCostPerMin.toFixed(1)}/min burning
                  </div>
                </div>
                {people.map((p) => (
                  <div key={p.id} className="person-row slide-in">
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{p.role} · {CURRENCY}{p.hourly}/hr · {CURRENCY}{((p.hourly / 60) * duration).toFixed(0)} this meeting</div>
                    </div>
                    <button className="btn btn-danger" onClick={() => removePerson(p.id)}>✕</button>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid #2d2d45", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#64748b" }}>Total for {duration} min</span>
                  <span style={{ color: "#fbbf24", fontWeight: 500 }}>{CURRENCY}{totalCost.toFixed(2)}</span>
                </div>
              </div>
            )}

            {people.length === 0 && (
              <div style={{ textAlign: "center", padding: "32px 0", color: "#475569", fontSize: 13 }}>
                Add attendees above to start calculating cost →
              </div>
            )}
          </div>
        )}

        {/* ===== PART B: Worth It? ===== */}
        {activeTab === "worth it?" && (
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Meeting Agenda</div>
              <div style={{ fontSize: 11, color: "#475569", marginBottom: 12 }}>Describe the purpose in one line. Be specific.</div>
              <textarea
                value={agenda} onChange={(e) => { setAgenda(e.target.value); setWorthResult(null); setSaved(false); }}
                placeholder="e.g. Finalize Q3 launch timeline and assign owners"
                style={{ background: "#1e1e30", border: "1px solid #2d2d45", color: "#e2e8f0", padding: "12px", borderRadius: 8, fontFamily: "'DM Mono', monospace", fontSize: 13, width: "100%", minHeight: 80, outline: "none", resize: "vertical" }}
              />
              <button className="btn btn-primary" onClick={evaluateWorth} style={{ width: "100%", marginTop: 10 }}>
                Evaluate Worth →
              </button>
            </div>

            {/* Cost Summary */}
            <div className="card" style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, color: "#64748b" }}>Current Meeting Cost</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 28, color: isTooExpensive ? "#ef4444" : "#fbbf24" }}>
                  {CURRENCY}{totalCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "#64748b" }}>{people.length} attendees · {duration} min</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{CURRENCY}{totalCostPerMin.toFixed(1)}/min</div>
              </div>
            </div>

            {/* Result */}
            {worthResult && (
              <div className="card slide-in" style={{ border: `1px solid ${worthResult.color}33`, background: `${worthResult.color}0a` }}>
                <div style={{ fontSize: 11, color: worthResult.color, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
                  Verdict: {worthResult.verdict.toUpperCase()}
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.6, color: "#e2e8f0" }}>{worthResult.message}</div>

                {worthResult.verdict !== "unclear" && worthResult.verdict !== "neutral" && (
                  <div style={{ marginTop: 16, padding: "12px", background: "#0f0f1a", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "#64748b", marginBottom: 8 }}>TIPS</div>
                    {worthResult.verdict === "skip" && <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>• Clarify what decision will be made<br />• Send a Loom or async doc instead<br />• If meeting must happen, cut to 15 min standup</div>}
                    {worthResult.verdict === "reconsider" && <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>• Remove 1-2 high-cost attendees<br />• Shorten duration by half<br />• Define one clear outcome</div>}
                    {worthResult.verdict === "worth" && <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>• Circulate the agenda beforehand<br />• Assign a timekeeper<br />• End with action items + owners</div>}
                    {worthResult.verdict === "maybe" && <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>• Rewrite agenda with a decision or action<br />• Could this be a 5-minute standup?<br />• Confirm if all attendees are required</div>}
                  </div>
                )}

                <button className="btn btn-outline" onClick={saveMeeting} style={{ marginTop: 14, width: "100%" }} disabled={saved}>
                  {saved ? "✓ Saved to History" : "Save This Meeting →"}
                </button>
              </div>
            )}

            {!worthResult && (
              <div style={{ textAlign: "center", padding: "24px 0", color: "#475569", fontSize: 13 }}>
                Enter an agenda and click Evaluate to get a recommendation
              </div>
            )}
          </div>
        )}

        {/* ===== PART C: History ===== */}
        {activeTab === "history" && (
          <div>
            {history.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
                <div style={{ color: "#64748b", fontSize: 13, lineHeight: 1.6 }}>No saved meetings yet.<br />Evaluate a meeting and save it to see history here.</div>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>
                  {history.length} past meeting{history.length > 1 ? "s" : ""}
                </div>
                {history.map((h) => {
                  const verdictColor = { worth: "#22c55e", skip: "#ef4444", reconsider: "#f97316", maybe: "#eab308", "not evaluated": "#64748b" }[h.verdict] || "#64748b";
                  return (
                    <div key={h.id} className="history-row slide-in">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{h.date} · {h.time}</div>
                        <span className="badge" style={{ background: `${verdictColor}22`, color: verdictColor }}>{h.verdict}</span>
                      </div>
                      <div style={{ fontSize: 13, color: "#e2e8f0", marginBottom: 6, fontStyle: h.agenda === "No agenda provided" ? "italic" : "normal" }}>{h.agenda}</div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{h.count} people · {h.duration} min · <span style={{ color: h.cost >= EXPENSIVE_THRESHOLD ? "#ef4444" : "#94a3b8" }}>{CURRENCY}{h.cost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span></div>
                      <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{h.people}</div>
                    </div>
                  );
                })}

                {/* Summary stats */}
                <div className="card" style={{ marginTop: 16 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Summary</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                    {[
                      { label: "Total Meetings", value: history.length },
                      { label: "Total Cost", value: `${CURRENCY}${history.reduce((s, h) => s + h.cost, 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` },
                      { label: "Avg Cost", value: `${CURRENCY}${(history.reduce((s, h) => s + h.cost, 0) / history.length).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` },
                    ].map((stat) => (
                      <div key={stat.label} style={{ textAlign: "center", padding: "12px", background: "#1e1e30", borderRadius: 8 }}>
                        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: "#fbbf24" }}>{stat.value}</div>
                        <div style={{ fontSize: 10, color: "#64748b", marginTop: 4 }}>{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
