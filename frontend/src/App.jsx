import { useEffect, useState } from "react";

// The FastAPI server must be running on this address (see backend/main.py).
const API_URL = "http://127.0.0.1:8000";

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Create a temporary local URL so the selected image can be displayed.
  // The cleanup function frees that URL when the selection changes.
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function handleFileChange(event) {
    const file = event.target.files[0];
    setSelectedFile(file || null);
    setResult(null);
    setError("");
  }

  async function handleAnalyze() {
    if (!selectedFile) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // FormData packages the file the same way an HTML form would.
      const formData = new FormData();
      formData.append("file", selectedFile);

      // fetch() sends the request to FastAPI. CORS must allow this origin.
      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "The upload failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Is the FastAPI server running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <h1>Simple Image Analyzer</h1>
      <p style={styles.hint}>Choose an image, then send it to the FastAPI backend for analysis.</p>

      <label style={styles.fileLabel}>
        <input type="file" accept="image/*" onChange={handleFileChange} />
      </label>

      <div style={{ marginTop: 16 }}>
        <button onClick={handleAnalyze} disabled={!selectedFile || loading} style={styles.button}>
          {loading ? "Analyzing..." : "Analyze image"}
        </button>
      </div>

      {error && <p style={styles.error}>Error: {error}</p>}

      <div style={styles.columns}>
        {previewUrl && (
          <section style={styles.card}>
            <h2>Selected image</h2>
            <img src={previewUrl} alt="Selected preview" style={styles.image} />
          </section>
        )}

        {result && (
          <section style={styles.card}>
            <h2>Analysis result</h2>
            <ul style={styles.list}>
              <li><strong>File name:</strong> {result.filename}</li>
              <li><strong>Width:</strong> {result.width} px</li>
              <li><strong>Height:</strong> {result.height} px</li>
              <li><strong>Color channels:</strong> {result.channels}</li>
            </ul>
            <h3>Processed image (grayscale + blur)</h3>
            <img src={result.processed_image} alt="Processed result" style={styles.image} />
          </section>
        )}
      </div>
    </main>
  );
}

const styles = {
  page: {
    fontFamily: "system-ui, sans-serif",
    maxWidth: 960,
    margin: "0 auto",
    padding: 24,
  },
  hint: { color: "#555" },
  fileLabel: { display: "inline-block", marginTop: 8 },
  button: {
    padding: "8px 16px",
    fontSize: 16,
    cursor: "pointer",
  },
  error: { color: "#b00020", marginTop: 16 },
  columns: {
    display: "flex",
    flexWrap: "wrap",
    gap: 24,
    marginTop: 24,
  },
  card: {
    flex: "1 1 360px",
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: 16,
  },
  image: { maxWidth: "100%", borderRadius: 4 },
  list: { lineHeight: 1.8, paddingLeft: 20 },
};
