import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLoading, applyServerState, addChatMessage } from "../store/complaintSlice";
import { sendMessage, uploadDocument } from "../api/assistantApi";

const SESSION_ID = "demo-session-1";

export default function AIAssistantPanel() {
  const [input, setInput] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const fileInputRef = useRef(null);
  const dispatch = useDispatch();
  const { chatMessages, status } = useSelector((s) => s.complaint);

  const runUpload = async (file) => {
    if (!file) return;
    dispatch(setLoading());
    const res = await uploadDocument(SESSION_ID, file);
    dispatch(applyServerState(res.data.state));
    dispatch(addChatMessage({ role: "assistant", text: res.data.reply }));
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    dispatch(addChatMessage({ role: "user", text: input }));
    dispatch(setLoading());
    const res = await sendMessage(SESSION_ID, input);
    dispatch(applyServerState(res.data.state));
    dispatch(addChatMessage({ role: "assistant", text: res.data.reply }));
    setInput("");
  };

  const handlePasteSubmit = async () => {
    if (!pasteText.trim()) return;
    dispatch(addChatMessage({ role: "user", text: "[Pasted complaint text]" }));
    dispatch(setLoading());
    const res = await sendMessage(SESSION_ID, pasteText);
    dispatch(applyServerState(res.data.state));
    dispatch(addChatMessage({ role: "assistant", text: res.data.reply }));
    setPasteText("");
    setShowPasteBox(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    runUpload(file);
  };

  return (
    <div className="ai-panel">
      <div className="ai-header">
        <h2>⚡ AI Complaint Intake Assistant</h2>
        <span className="beta-badge">BETA</span>
      </div>

      <div
        className={`dropzone ${dragActive ? "active" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()}
      >
        <p>📤 Drag &amp; drop complaint document here</p>
        <p className="browse-link">or click to browse</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.eml"
          hidden
          onChange={(e) => runUpload(e.target.files[0])}
        />
      </div>

      <div className="divider"><span>OR</span></div>

      <button
        type="button"
        className="paste-text-btn"
        onClick={() => setShowPasteBox((v) => !v)}
      >
        📄 Paste Complaint Text / Email
      </button>

      {showPasteBox && (
        <div className="paste-box">
          <textarea
            rows={5}
            placeholder="Paste the complaint email or text here..."
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <div className="paste-box-actions">
            <button
              type="button"
              className="btn-reset"
              onClick={() => { setShowPasteBox(false); setPasteText(""); }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-save"
              onClick={handlePasteSubmit}
              disabled={status === "loading" || !pasteText.trim()}
            >
              Extract from Text
            </button>
          </div>
        </div>
      )}

      <p className="supported-formats">✅ Supported formats: PDF, DOCX, TXT, EML · Max file size: 10MB</p>

      {status === "loading" && (
        <div className="extraction-progress">
          <div className="progress-label">
            <span>EXTRACTION PROGRESS</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" /></div>
          <p className="progress-note">Analyzing document content and extracting key details...</p>
        </div>
      )}

      <div className="chat-log">
        <div className="ai-assistant-label">AI ASSISTANT</div>
        {chatMessages.length === 0 && (
          <div className="chat-msg assistant">
            🤖 Upload a complaint document or paste text above. I will automatically
            extract the details and populate the form for you.
          </div>
        )}
        {chatMessages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role}`}>{m.text}</div>
        ))}
      </div>

      <div className="chat-input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything about this complaint..."
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button onClick={handleSend} disabled={status === "loading"}>➤</button>
      </div>
      <p className="disclaimer">AI responses may contain errors. Please verify information.</p>
    </div>
  );
}