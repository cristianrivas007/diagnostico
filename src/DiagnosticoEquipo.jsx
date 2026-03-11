import { useState, useRef } from "react";

const initialState = {
  // Datos generales
  marca: "", tipoEquipo: "", modelo: "",
  anioFabricacion: "", placaBase: "", numeroSerie: "",
  // Cliente
  nombreCliente: "", telefonoCliente: "", correoCliente: "",
  // Técnico
  nombreTecnico: "", fechaDiagnostico: new Date().toISOString().split("T")[0],
  // Socket
  socketCompatibilidad: { core2duo: false, core2quad: false, pentium: false, celeron: false, otro: false },
  socketOtro: "",
  // Estado físico
  danosPinesDeformados: false, danosPinesFaltantes: false, danosPinesOtro: false, danosPinesOtroDesc: "",
  efectosFallosEncender: false, efectosReconocimiento: false, efectosInestabilidad: false, efectosOtro: false,
  comentariosDanos: "",
  // Diagnóstico
  estadoGeneral: "",
  repMicrosoldadura: false, repReemplazo: false, repActualizacion: false, repOtro: false, repOtroDesc: "",
  recomendacionDetalle: "",
  // Conclusiones
  conclusiones: [""],
  comentariosAdicionales: "",
  observacionesTecnico: "",
  // Costo
  costoEstimado: "",
  // Imágenes
  imagenes: [],
};

export default function DiagnosticoEquipo() {
  const [form, setForm] = useState(initialState);
  const [step, setStep] = useState(1);
  const [sent, setSent] = useState(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const fileRef = useRef();

  const set = (field) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: val }));
  };

  const setNested = (field, key) => (e) => {
    setForm((f) => ({ ...f, [field]: { ...f[field], [key]: e.target.checked } }));
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm((f) => ({
          ...f,
          imagenes: [...f.imagenes, { name: file.name, url: ev.target.result }],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (i) => setForm((f) => ({ ...f, imagenes: f.imagenes.filter((_, idx) => idx !== i) }));

  const updateConclusion = (i, val) => {
    const c = [...form.conclusiones];
    c[i] = val;
    setForm((f) => ({ ...f, conclusiones: c }));
  };

  const addConclusion = () => setForm((f) => ({ ...f, conclusiones: [...f.conclusiones, ""] }));
  const removeConclusion = (i) => setForm((f) => ({ ...f, conclusiones: f.conclusiones.filter((_, idx) => idx !== i) }));

  // Build diagnostic message text
  const buildMessage = () => {
    return `🔧 *DIAGNÓSTICO TÉCNICO - ${form.marca} ${form.modelo}*
━━━━━━━━━━━━━━━━━━━━━━
📋 *DATOS DEL EQUIPO*
• Marca: ${form.marca}
• Tipo: ${form.tipoEquipo}
• Modelo: ${form.modelo}
• Año: ${form.anioFabricacion}
• Placa base: ${form.placaBase}
• N° Serie: ${form.numeroSerie}

🔩 *ESTADO DEL SOCKET*
${form.comentariosDanos}

⚠️ *DIAGNÓSTICO*
${form.estadoGeneral}

✅ *RECOMENDACIÓN*
${form.recomendacionDetalle}

📝 *CONCLUSIONES*
${form.conclusiones.map((c, i) => `${i + 1}. ${c}`).join("\n")}

💡 *OBSERVACIONES ADICIONALES*
${form.comentariosAdicionales}

${form.costoEstimado ? `💲 *COSTO ESTIMADO:* ${form.costoEstimado}` : ""}

👨‍💻 Técnico: ${form.nombreTecnico}
📅 Fecha: ${form.fechaDiagnostico}
━━━━━━━━━━━━━━━━━━━━━━`;
  };

  const sendWhatsApp = () => {
    const phone = form.telefonoCliente.replace(/\D/g, "");
    const fullPhone = phone.startsWith("593") ? phone : `593${phone.replace(/^0/, "")}`;
    const msg = encodeURIComponent(buildMessage());
    window.open(`https://wa.me/${fullPhone}?text=${msg}`, "_blank");
    setSent("whatsapp");
    setShowSendModal(false);
  };

  const sendEmail = () => {
    const subject = encodeURIComponent(`Diagnóstico Técnico - ${form.marca} ${form.modelo}`);
    const body = encodeURIComponent(buildMessage().replace(/\*/g, ""));
    window.open(`mailto:${form.correoCliente}?subject=${subject}&body=${body}`, "_blank");
    setSent("email");
    setShowSendModal(false);
  };

  const steps = [
    { id: 1, icon: "📋", label: "General" },
    { id: 2, icon: "🔌", label: "Socket" },
    { id: 3, icon: "🛠️", label: "Diagnóstico" },
    { id: 4, icon: "📝", label: "Conclusiones" },
    { id: 5, icon: "📸", label: "Imágenes" },
  ];

  return (
    <div style={s.app}>
      {/* Header */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <div style={s.logo}>
            <span style={s.logoIcon}>🔬</span>
            <div>
              <div style={s.logoTitle}>TechService</div>
              <div style={s.logoSub}>Sistema de Diagnóstico</div>
            </div>
          </div>
          <div style={s.headerBadge}>
            <span style={s.badgeDate}>📅 {form.fechaDiagnostico}</span>
          </div>
        </div>
      </header>

      <main style={s.main}>
        <div style={s.pageHeader}>
          <h1 style={s.pageTitle}>DIAGNÓSTICO TÉCNICO DE EQUIPO</h1>
          <p style={s.pageSub}>Complete el formulario y envíe el diagnóstico al cliente</p>
        </div>

        {/* Steps */}
        <div style={s.steps}>
          {steps.map((st, i) => (
            <div key={st.id} style={s.stepRow}>
              <button onClick={() => setStep(st.id)} style={{ ...s.stepBtn, ...(step === st.id ? s.stepActive : step > st.id ? s.stepDone : {}) }}>
                <span>{step > st.id ? "✓" : st.icon}</span>
                <span style={s.stepLbl}>{st.label}</span>
              </button>
              {i < steps.length - 1 && <div style={{ ...s.stepLine, ...(step > st.id ? s.stepLineDone : {}) }} />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div style={s.card}>
          {step === 1 && <StepGeneral form={form} set={set} />}
          {step === 2 && <StepSocket form={form} set={set} setNested={setNested} />}
          {step === 3 && <StepDiagnostico form={form} set={set} />}
          {step === 4 && <StepConclusiones form={form} set={set} updateConclusion={updateConclusion} addConclusion={addConclusion} removeConclusion={removeConclusion} />}
          {step === 5 && <StepImagenes form={form} fileRef={fileRef} handleImages={handleImages} removeImage={removeImage} />}

          {/* Nav */}
          <div style={s.navRow}>
            {step > 1 ? <button style={s.btnSec} onClick={() => setStep(s => s - 1)}>← Atrás</button> : <div />}
            <div style={s.navRight}>
              {step === 5 && (
                <button style={s.btnSend} onClick={() => setShowSendModal(true)}>
                  📤 Enviar Diagnóstico
                </button>
              )}
              {step < 5 && <button style={s.btnPri} onClick={() => setStep(s => s + 1)}>Siguiente →</button>}
            </div>
          </div>
        </div>

        {/* Sent confirmation */}
        {sent && (
          <div style={s.sentBanner}>
            {sent === "whatsapp" ? "✅ Diagnóstico enviado por WhatsApp correctamente" : "✅ Diagnóstico enviado al correo correctamente"}
            <button style={s.sentClose} onClick={() => setSent(null)}>✕</button>
          </div>
        )}
      </main>

      {/* Send Modal */}
      {showSendModal && (
        <div style={s.modalOverlay} onClick={() => setShowSendModal(false)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={s.modalTitle}>📤 Enviar Diagnóstico</h2>
            <p style={s.modalSub}>Elige cómo deseas enviar el diagnóstico al cliente</p>

            <div style={s.clientInfo}>
              <div style={s.clientRow}>
                <span style={s.clientLabel}>Cliente:</span>
                <span style={s.clientVal}>{form.nombreCliente || "—"}</span>
              </div>
              <div style={s.clientRow}>
                <span style={s.clientLabel}>Teléfono:</span>
                <span style={s.clientVal}>{form.telefonoCliente || "—"}</span>
              </div>
              <div style={s.clientRow}>
                <span style={s.clientLabel}>Correo:</span>
                <span style={s.clientVal}>{form.correoCliente || "—"}</span>
              </div>
            </div>

            <div style={s.sendBtns}>
              <button style={s.btnWhatsapp} onClick={sendWhatsApp} disabled={!form.telefonoCliente}>
                <span style={{ fontSize: 28 }}>💬</span>
                <div>
                  <div style={s.sendBtnTitle}>WhatsApp</div>
                  <div style={s.sendBtnSub}>Enviar por mensaje</div>
                </div>
              </button>
              <button style={s.btnEmail} onClick={sendEmail} disabled={!form.correoCliente}>
                <span style={{ fontSize: 28 }}>📧</span>
                <div>
                  <div style={s.sendBtnTitle}>Correo</div>
                  <div style={s.sendBtnSub}>Enviar por email</div>
                </div>
              </button>
            </div>

            {(!form.telefonoCliente || !form.correoCliente) && (
              <div style={s.modalWarning}>
                ⚠️ Completa el teléfono y correo del cliente en el Paso 1 para habilitar el envío
              </div>
            )}

            <button style={s.modalClose} onClick={() => setShowSendModal(false)}>Cancelar</button>
          </div>
        </div>
      )}

      <footer style={s.footer}>© 2025 TechService — Sistema de Diagnóstico Técnico</footer>
    </div>
  );
}

/* ── Step 1: Datos Generales ─────────────────── */
function StepGeneral({ form, set }) {
  return (
    <div>
      <Sec icon="💻" title="Datos del Equipo" />
      <div style={s.grid2}>
        <Field label="Marca" value={form.marca} onChange={set("marca")} placeholder="Dell, HP, Lenovo..." />
        <Field label="Tipo de Equipo" value={form.tipoEquipo} onChange={set("tipoEquipo")} placeholder="PC Escritorio, Laptop..." />
        <Field label="Modelo" value={form.modelo} onChange={set("modelo")} placeholder="OptiPlex 380..." />
        <Field label="Año de Fabricación" value={form.anioFabricacion} onChange={set("anioFabricacion")} placeholder="2010" />
        <Field label="Placa Base" value={form.placaBase} onChange={set("placaBase")} placeholder="Dell KA0121..." />
        <Field label="N° Serie / Referencia" value={form.numeroSerie} onChange={set("numeroSerie")} placeholder="E93839" />
      </div>

      <div style={s.divider} />
      <Sec icon="👤" title="Datos del Cliente" />
      <div style={s.grid2}>
        <Field label="Nombre del Cliente *" value={form.nombreCliente} onChange={set("nombreCliente")} placeholder="Nombre completo" />
        <Field label="Teléfono (WhatsApp) *" value={form.telefonoCliente} onChange={set("telefonoCliente")} placeholder="0999 123 456" />
        <Field label="Correo Electrónico *" value={form.correoCliente} onChange={set("correoCliente")} placeholder="cliente@correo.com" type="email" />
        <Field label="Costo Estimado ($)" value={form.costoEstimado} onChange={set("costoEstimado")} placeholder="Ej. $45.00" />
      </div>

      <div style={s.divider} />
      <Sec icon="👨‍💻" title="Datos del Técnico" />
      <div style={s.grid2}>
        <Field label="Nombre del Técnico" value={form.nombreTecnico} onChange={set("nombreTecnico")} placeholder="Tu nombre" />
        <Field label="Fecha del Diagnóstico" value={form.fechaDiagnostico} onChange={set("fechaDiagnostico")} type="date" />
      </div>
    </div>
  );
}

/* ── Step 2: Socket ──────────────────────────── */
function StepSocket({ form, set, setNested }) {
  return (
    <div>
      <Sec icon="🔌" title="Análisis del Procesador y Zócalo" />
      <div style={s.infoBox}>
        <span>ℹ️</span>
        <p style={s.infoTxt}>El socket es un sistema electromecánico que permite instalar, extraer y reemplazar el procesador sin necesidad de soldadura.</p>
      </div>

      <label style={s.label}>Compatibilidad del Socket</label>
      <div style={s.checkGrid}>
        {[
          ["core2duo", "Intel Core 2 Duo"],
          ["core2quad", "Intel Core 2 Quad"],
          ["pentium", "Intel Pentium"],
          ["celeron", "Intel Celeron"],
        ].map(([k, lbl]) => (
          <ChkItem key={k} label={lbl} checked={form.socketCompatibilidad[k]} onChange={setNested("socketCompatibilidad", k)} />
        ))}
      </div>

      <div style={s.divider} />
      <Sec icon="🔍" title="Inspección Física del Socket" />

      <label style={s.label}>Daños Observados</label>
      <div style={s.checkGrid}>
        <ChkItem label="⚠️ Pines deformados" checked={form.danosPinesDeformados} onChange={set("danosPinesDeformados")} />
        <ChkItem label="❌ Pines faltantes" checked={form.danosPinesFaltantes} onChange={set("danosPinesFaltantes")} />
        <ChkItem label="📝 Otro" checked={form.danosPinesOtro} onChange={set("danosPinesOtro")} />
      </div>
      {form.danosPinesOtro && <Field label="Especifique" value={form.danosPinesOtroDesc} onChange={set("danosPinesOtroDesc")} placeholder="Describa el daño..." full />}

      <label style={{ ...s.label, marginTop: 16 }}>Efectos Posibles</label>
      <div style={s.checkGrid}>
        <ChkItem label="⚡ Fallos al encender" checked={form.efectosFallosEncender} onChange={set("efectosFallosEncender")} />
        <ChkItem label="🔎 Problemas de reconocimiento" checked={form.efectosReconocimiento} onChange={set("efectosReconocimiento")} />
        <ChkItem label="📉 Inestabilidad" checked={form.efectosInestabilidad} onChange={set("efectosInestabilidad")} />
        <ChkItem label="📝 Otro" checked={form.efectosOtro} onChange={set("efectosOtro")} />
      </div>

      <Field label="Comentarios sobre los daños" value={form.comentariosDanos} onChange={set("comentariosDanos")} placeholder="Describe los daños observados..." textarea full rows={4} />
    </div>
  );
}

/* ── Step 3: Diagnóstico ─────────────────────── */
function StepDiagnostico({ form, set }) {
  return (
    <div>
      <Sec icon="🛠️" title="Diagnóstico y Estado General" />
      <Field label="Estado General del Socket / Placa Base" value={form.estadoGeneral} onChange={set("estadoGeneral")} textarea full rows={3} placeholder="Describe el estado general..." />

      <div style={s.divider} />
      <Sec icon="🔧" title="Reparación Recomendada" />
      <div style={s.checkGrid}>
        <ChkItem label="🔬 Microsoldadura" checked={form.repMicrosoldadura} onChange={set("repMicrosoldadura")} />
        <ChkItem label="🔄 Reemplazo de placa base" checked={form.repReemplazo} onChange={set("repReemplazo")} />
        <ChkItem label="⬆️ Actualización del equipo" checked={form.repActualizacion} onChange={set("repActualizacion")} />
        <ChkItem label="📝 Otro" checked={form.repOtro} onChange={set("repOtro")} />
      </div>
      {form.repOtro && <Field label="Especifique" value={form.repOtroDesc} onChange={set("repOtroDesc")} placeholder="Describa la reparación..." full />}

      <Field label="Detalle de la Recomendación" value={form.recomendacionDetalle} onChange={set("recomendacionDetalle")} textarea full rows={4} placeholder="Explique en detalle la recomendación..." />

      <div style={s.divider} />
      <Sec icon="👁️" title="Observaciones del Técnico" />
      <Field label="Observaciones finales" value={form.observacionesTecnico} onChange={set("observacionesTecnico")} textarea full rows={3} placeholder="Observaciones adicionales del técnico..." />
    </div>
  );
}

/* ── Step 4: Conclusiones ────────────────────── */
function StepConclusiones({ form, set, updateConclusion, addConclusion, removeConclusion }) {
  return (
    <div>
      <Sec icon="📝" title="Conclusiones y Recomendaciones" />
      <div style={{ marginBottom: 20 }}>
        {form.conclusiones.map((c, i) => (
          <div key={i} style={s.conclusionRow}>
            <div style={s.conclusionNum}>{i + 1}</div>
            <input style={{ ...s.input, flex: 1 }} value={c} onChange={(e) => updateConclusion(i, e.target.value)} placeholder={`Conclusión ${i + 1}...`} />
            <button style={s.removeBtn} onClick={() => removeConclusion(i)}>✕</button>
          </div>
        ))}
        <button style={s.addBtn} onClick={addConclusion}>+ Agregar conclusión</button>
      </div>

      <div style={s.divider} />
      <Field label="Comentarios Adicionales" value={form.comentariosAdicionales} onChange={set("comentariosAdicionales")} textarea full rows={3} placeholder="Comentarios extra para el cliente..." />
    </div>
  );
}

/* ── Step 5: Imágenes ────────────────────────── */
function StepImagenes({ form, fileRef, handleImages, removeImage }) {
  return (
    <div>
      <Sec icon="📸" title="Fotografías del Diagnóstico" />
      <p style={s.imgSubtitle}>Adjunta fotos del equipo, daños o partes relevantes para el diagnóstico</p>

      <div style={s.uploadZone} onClick={() => fileRef.current.click()}>
        <div style={s.uploadIcon}>📁</div>
        <div style={s.uploadText}>Haz clic para seleccionar imágenes</div>
        <div style={s.uploadSub}>JPG, PNG, WEBP — Múltiples archivos permitidos</div>
        <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={handleImages} />
      </div>

      {form.imagenes.length > 0 && (
        <div style={s.imgGrid}>
          {form.imagenes.map((img, i) => (
            <div key={i} style={s.imgCard}>
              <img src={img.url} alt={img.name} style={s.imgThumb} />
              <div style={s.imgName}>{img.name}</div>
              <button style={s.imgRemove} onClick={() => removeImage(i)}>🗑️ Eliminar</button>
            </div>
          ))}
        </div>
      )}

      {form.imagenes.length === 0 && (
        <div style={s.noImages}>
          <span style={{ fontSize: 40 }}>🖼️</span>
          <p style={{ color: "#475569", marginTop: 8 }}>No hay imágenes adjuntas</p>
        </div>
      )}

      <div style={s.divider} />
      <div style={s.previewBox}>
        <h3 style={s.previewTitle}>👁️ Vista Previa del Mensaje</h3>
        <pre style={s.previewText}>
{`🔧 DIAGNÓSTICO TÉCNICO - ${form.marca} ${form.modelo}
━━━━━━━━━━━━━━━━━━━━━━
📋 DATOS DEL EQUIPO
• Marca: ${form.marca} | Tipo: ${form.tipoEquipo}
• Modelo: ${form.modelo} | Año: ${form.anioFabricacion}
• N° Serie: ${form.numeroSerie}

⚠️ DIAGNÓSTICO
${form.estadoGeneral}

✅ RECOMENDACIÓN
${form.recomendacionDetalle}

👨‍💻 Técnico: ${form.nombreTecnico}
📅 Fecha: ${form.fechaDiagnostico}
${form.costoEstimado ? `💲 Costo estimado: ${form.costoEstimado}` : ""}`}
        </pre>
      </div>
    </div>
  );
}

/* ── Reusable ────────────────────────────────── */
function Sec({ icon, title }) {
  return (
    <div style={s.sec}>
      <span style={s.secIcon}>{icon}</span>
      <h2 style={s.secTitle}>{title}</h2>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", textarea, full, rows = 3 }) {
  return (
    <div style={{ ...s.fg, ...(full ? { gridColumn: "1/-1" } : {}) }}>
      <label style={s.label}>{label}</label>
      {textarea
        ? <textarea style={{ ...s.input, ...s.ta, minHeight: rows * 26 }} value={value} onChange={onChange} placeholder={placeholder} rows={rows} />
        : <input style={s.input} type={type} value={value} onChange={onChange} placeholder={placeholder} />}
    </div>
  );
}

function ChkItem({ label, checked, onChange }) {
  return (
    <label style={{ ...s.chk, ...(checked ? s.chkOn : {}) }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ accentColor: "#f59e0b" }} />
      <span>{label}</span>
    </label>
  );
}

/* ── Styles ──────────────────────────────────── */
const s = {
  app: { minHeight: "100vh", width: "100%", background: "#f1f5f9", fontFamily: "'Segoe UI',system-ui,sans-serif", color: "#1e293b", overflowX: "hidden" },
  header: { background: "#fff", borderBottom: "2px solid #e2e8f0", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  headerInner: { maxWidth: 960, margin: "0 auto", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  logo: { display: "flex", alignItems: "center", gap: 12 },
  logoIcon: { fontSize: 28 },
  logoTitle: { fontSize: 18, fontWeight: 800, color: "#d97706", letterSpacing: 1 },
  logoSub: { fontSize: 11, color: "#94a3b8", letterSpacing: 1, textTransform: "uppercase" },
  headerBadge: { display: "flex", gap: 10, alignItems: "center" },
  badgeDate: { background: "#fef3c7", color: "#d97706", border: "1px solid #fcd34d", padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600 },
  main: { maxWidth: 960, margin: "0 auto", padding: "28px 20px", width: "100%", boxSizing: "border-box" },
  pageHeader: { textAlign: "center", marginBottom: 28 },
  pageTitle: { fontSize: 20, fontWeight: 900, color: "#1e293b", letterSpacing: 0.5, margin: "0 0 6px" },
  pageSub: { color: "#94a3b8", fontSize: 13 },
  steps: { display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 4, marginBottom: 28 },
  stepRow: { display: "flex", alignItems: "center" },
  stepBtn: { display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "8px 10px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, cursor: "pointer", color: "#94a3b8", fontSize: 18, fontWeight: 600, transition: "all 0.2s", minWidth: 58, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
  stepActive: { background: "#fef3c7", border: "1px solid #fcd34d", color: "#d97706" },
  stepDone: { background: "#dcfce7", border: "1px solid #86efac", color: "#16a34a" },
  stepLbl: { fontSize: 10, letterSpacing: 0.5 },
  stepLine: { width: 20, height: 2, background: "#e2e8f0", margin: "0 2px" },
  stepLineDone: { background: "#86efac" },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: "28px 24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", boxSizing: "border-box" },
  sec: { display: "flex", alignItems: "center", gap: 10, marginBottom: 18, paddingBottom: 12, borderBottom: "2px solid #fef3c7" },
  secIcon: { fontSize: 20 },
  secTitle: { fontSize: 14, fontWeight: 700, color: "#d97706", margin: 0, textTransform: "uppercase", letterSpacing: 0.8 },
  divider: { height: 1, background: "#e2e8f0", margin: "24px 0" },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14, marginBottom: 14 },
  fg: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 14 },
  label: { fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4, display: "block" },
  input: { background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "10px 13px", color: "#1e293b", fontSize: 13, outline: "none", width: "100%", boxSizing: "border-box", fontFamily: "inherit" },
  ta: { resize: "vertical", lineHeight: 1.6 },
  checkGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 8, marginBottom: 14 },
  chk: { display: "flex", alignItems: "center", gap: 8, padding: "9px 13px", background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 9, cursor: "pointer", fontSize: 13, color: "#64748b", transition: "all 0.2s", userSelect: "none", boxSizing: "border-box" },
  chkOn: { background: "#fef3c7", border: "1.5px solid #fcd34d", color: "#92400e" },
  infoBox: { display: "flex", gap: 10, alignItems: "flex-start", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "12px 16px", marginBottom: 18 },
  infoTxt: { margin: 0, color: "#1d4ed8", fontSize: 13, lineHeight: 1.6 },
  conclusionRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 10 },
  conclusionNum: { minWidth: 28, height: 28, background: "#fef3c7", border: "1px solid #fcd34d", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#d97706", fontWeight: 700, fontSize: 12 },
  removeBtn: { background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 12 },
  addBtn: { background: "#fef3c7", border: "1px dashed #fcd34d", color: "#d97706", borderRadius: 9, padding: "10px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600, width: "100%", marginTop: 4 },
  uploadZone: { border: "2px dashed #fcd34d", borderRadius: 14, padding: "36px 20px", textAlign: "center", cursor: "pointer", background: "#fffbeb", transition: "all 0.2s", marginBottom: 20 },
  uploadIcon: { fontSize: 40, marginBottom: 10 },
  uploadText: { color: "#d97706", fontWeight: 600, fontSize: 14, marginBottom: 4 },
  uploadSub: { color: "#94a3b8", fontSize: 12 },
  imgGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 14, marginBottom: 20 },
  imgCard: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  imgThumb: { width: "100%", height: 120, objectFit: "cover" },
  imgName: { padding: "8px 10px", fontSize: 11, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  imgRemove: { display: "block", width: "100%", background: "#fef2f2", border: "none", borderTop: "1px solid #fecaca", color: "#dc2626", padding: "8px", cursor: "pointer", fontSize: 12 },
  noImages: { textAlign: "center", padding: "30px 0", marginBottom: 20 },
  imgSubtitle: { color: "#94a3b8", fontSize: 13, marginBottom: 18 },
  previewBox: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18 },
  previewTitle: { fontSize: 13, fontWeight: 700, color: "#d97706", marginBottom: 12 },
  previewText: { fontSize: 12, color: "#475569", lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0, fontFamily: "monospace" },
  navRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 28, paddingTop: 20, borderTop: "1px solid #e2e8f0" },
  navRight: { display: "flex", gap: 10 },
  btnPri: { background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "#fff", border: "none", borderRadius: 10, padding: "11px 26px", fontSize: 13, fontWeight: 700, cursor: "pointer" },
  btnSec: { background: "#f1f5f9", color: "#64748b", border: "1px solid #e2e8f0", borderRadius: 10, padding: "11px 22px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnSend: { background: "linear-gradient(135deg,#10b981,#059669)", color: "#fff", border: "none", borderRadius: 10, padding: "11px 26px", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(16,185,129,0.25)" },
  sentBanner: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#dcfce7", border: "1px solid #86efac", borderRadius: 12, padding: "14px 20px", marginTop: 16, color: "#15803d", fontSize: 14, fontWeight: 600 },
  sentClose: { background: "none", border: "none", color: "#15803d", cursor: "pointer", fontSize: 16 },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20 },
  modal: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 32, maxWidth: 440, width: "100%", boxShadow: "0 16px 48px rgba(0,0,0,0.15)" },
  modalTitle: { fontSize: 20, fontWeight: 800, color: "#1e293b", margin: "0 0 6px" },
  modalSub: { color: "#94a3b8", fontSize: 13, marginBottom: 20 },
  clientInfo: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "14px 16px", marginBottom: 20 },
  clientRow: { display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #f1f5f9" },
  clientLabel: { fontSize: 12, color: "#94a3b8" },
  clientVal: { fontSize: 12, color: "#1e293b", fontWeight: 600 },
  sendBtns: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 },
  btnWhatsapp: { display: "flex", alignItems: "center", gap: 12, padding: "16px 14px", background: "#f0fdf4", border: "1.5px solid #86efac", borderRadius: 12, cursor: "pointer", color: "#15803d", textAlign: "left", transition: "all 0.2s" },
  btnEmail: { display: "flex", alignItems: "center", gap: 12, padding: "16px 14px", background: "#eff6ff", border: "1.5px solid #93c5fd", borderRadius: 12, cursor: "pointer", color: "#1d4ed8", textAlign: "left", transition: "all 0.2s" },
  sendBtnTitle: { fontSize: 14, fontWeight: 700 },
  sendBtnSub: { fontSize: 11, opacity: 0.7 },
  modalWarning: { background: "#fefce8", border: "1px solid #fde047", borderRadius: 8, padding: "10px 14px", color: "#854d0e", fontSize: 12, marginBottom: 16 },
  modalClose: { width: "100%", background: "#f1f5f9", border: "1px solid #e2e8f0", color: "#64748b", borderRadius: 10, padding: "11px", cursor: "pointer", fontSize: 13, fontWeight: 600 },
  footer: { textAlign: "center", padding: "20px", color: "#cbd5e1", fontSize: 12 },
};
