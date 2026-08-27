import React, { useCallback } from "react";
import VerticalView from "./VerticalView";
import {
  fetchQuaderniStatic,
  fetchQuadernoStatic,
  refreshQuaderniSnapshot,
  fetchAttachments,
  uploadAttachment,
  attachmentDownloadUrl,
} from "./api";
import { C } from "./theme";

function App() {
  const fetchList = useCallback(() => fetchQuaderniStatic(), []);
  const fetchOne = useCallback((id) => fetchQuadernoStatic(id), []);

  return (
    <div
      style={{
        display: "flex", flexDirection: "column", height: "100vh", width: "100%",
        background: `radial-gradient(1200px 600px at 15% -10%, rgba(139,92,246,0.20), transparent 60%),
                     radial-gradient(900px 500px at 100% 10%, rgba(217,70,168,0.14), transparent 55%),
                     radial-gradient(700px 500px at 50% 100%, rgba(245,166,35,0.08), transparent 55%),
                     ${C.bg}`,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: C.text,
      }}
    >
      <div style={{ padding: "16px 26px", borderBottom: `1px solid ${C.panelBorder}` }}>
        <div style={{ fontSize: 15.5, fontWeight: 700, letterSpacing: "-0.01em" }}>Quaderni del Cluster</div>
        <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, color: C.textFaint, letterSpacing: "0.05em", marginTop: 2 }}>
          libreria transmediale · Edizioni Cluster Minit · versione statica (nessuna IA)
        </div>
      </div>
      <VerticalView
        fetchList={fetchList}
        fetchOne={fetchOne}
        onRefresh={refreshQuaderniSnapshot}
        fetchAttachments={fetchAttachments}
        uploadAttachment={uploadAttachment}
        attachmentDownloadUrl={attachmentDownloadUrl}
      />
    </div>
  );
}

export default App;
