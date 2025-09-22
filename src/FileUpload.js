// src/FileUpload.js
import React, { useState } from "react";
import { supabase } from "./supabaseClient";
import useUser from "./useUser";

export default function FileUpload({ onUploadComplete = () => {} }) {
  const user = useUser();
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");

  const BUCKET = "drive_files";
  const TABLE = "drive_files";

  const handleFile = (e) => setFile(e.target.files?.[0] ?? null);

  const uploadFile = async () => {
    setMsg("");
    if (!user) { setMsg("Sign in first"); return; }
    if (!file) { setMsg("Choose a file"); return; }

    const path = `${user.id}/${Date.now()}_${file.name}`;

    setMsg("Uploading…");
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });

    if (uploadError) { setMsg("Upload failed: " + (uploadError.message ?? uploadError)); return; }

    const { error: insertError } = await supabase.from(TABLE).insert({
      user_id: user.id,
      path,
      file_name: file.name,
      file_type: file.type,
      file_size: file.size,
    });

    if (insertError) { setMsg("Metadata save failed: " + (insertError.message ?? insertError)); return; }

    setMsg("Uploaded successfully ✅");
    setFile(null);
    onUploadComplete();
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <h4>Upload</h4>
      <input type="file" onChange={handleFile} />
      <div style={{ marginTop: 8 }}>
        <button onClick={uploadFile}>Upload</button>
      </div>
      {msg && <div style={{ marginTop: 8 }}>{msg}</div>}
    </div>
  );
}