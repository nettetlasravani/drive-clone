// src/FileList.jsx
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import useUser from "./useUser";
import FileUpload from "./FileUpload";

export default function FileList() {
  const user = useUser();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const BUCKET = "drive_files";
  const TABLE = "drive_files";

  const fetchFiles = useCallback(async () => {
    setErr("");
    if (!user) { setFiles([]); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.from(TABLE)
        .select("id, user_id, path, file_name, file_type, file_size, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) { setErr(error.message ?? String(error)); setFiles([]); }
      else setFiles(data ?? []);
    } catch (e) {
      setErr(e.message ?? String(e));
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchFiles(); }, [fetchFiles]);

  const handlePreview = async (path) => {
    // try public url first
    const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
    if (pub?.publicUrl) { window.open(pub.publicUrl, "_blank"); return; }

    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60);
    if (error) { alert("Preview error: " + (error.message ?? error)); return; }
    window.open(data.signedUrl, "_blank");
  };

  const handleDownload = async (path, filename) => {
    try {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60);
      if (error) { alert("Download error: " + (error.message ?? error)); return; }
      const res = await fetch(data.signedUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || path.split("/").pop();
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert("Download failed: " + (e.message ?? e));
    }
  };

  const handleDelete = async (rowId, path) => {
    if (!confirm("Delete this file?")) return;
    const { error: rmError } = await supabase.storage.from(BUCKET).remove([path]);
    if (rmError) { alert("Failed to delete storage object: " + (rmError.message ?? rmError)); return; }

    const { error: delError } = await supabase.from(TABLE).delete().eq("id", rowId);
    if (delError) { alert("Failed to delete metadata: " + (delError.message ?? delError)); return; }
    fetchFiles();
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <strong>Signed in as:</strong> {user?.email ?? "not signed in"}
      </div>

      <FileUpload onUploadComplete={fetchFiles} />

      <h4>Your files</h4>
      {loading && <div>Loading...</div>}
      {err && <div style={{ color: "red" }}>Error: {err}</div>}
      {!loading && files.length === 0 && <div>No files</div>}

      {files.map((f) => (
        <div key={f.id} style={{ borderBottom: "1px solid #ddd", padding: "12px 0" }}>
          <div style={{ fontWeight: "bold" }}>{f.file_name}</div>
          <div style={{ fontSize: 12, color: "#555" }}>
            {f.file_size} bytes · uploaded {new Date(f.created_at).toLocaleString()}
          </div>
          <div style={{ marginTop: 8 }}>
            <button onClick={() => handlePreview(f.path)} style={{ marginRight: 8 }}>Preview</button>
            <button onClick={() => handleDownload(f.path, f.file_name)} style={{ marginRight: 8 }}>
              Download
            </button>
            <button onClick={() => handleDelete(f.id, f.path)} style={{ background: "#fdd" }}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}