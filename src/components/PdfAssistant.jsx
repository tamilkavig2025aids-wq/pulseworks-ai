import { useState } from "react";
import backendApi from "../services/backendApi";

function PdfAssistant({ taskId }) {
  const [file, setFile] = useState(null);
  const [document, setDocument] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("taskId", taskId);

    setUploading(true);
    setError("");
    setAnswer("");
    setSources([]);
    setDocument(null);

    try {
      const response = await backendApi.post(
  "/uploads/pdf",
  formData,
  {
    timeout: 120000,
    headers: {
      "Content-Type": undefined
    }
  }
);

      setDocument(response.data.document);
      setFile(null);

      event.target.reset();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "PDF upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleAskQuestion(event) {
    event.preventDefault();

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    setAsking(true);
    setError("");
    setAnswer("");
    setSources([]);

    try {
      const response = await backendApi.post(
        "/ai/ask-pdf",
        {
          taskId,
          question: question.trim()
        },
        { timeout: 120000 }
      );

      setAnswer(response.data.data.answer);
      setSources(response.data.data.sources || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to answer your question."
      );
    } finally {
      setAsking(false);
    }
  }

  return (
    <section className="pdf-assistant">
      <div className="pdf-assistant-heading">
        <h3>PDF Assistant</h3>
        <p>Upload a document and ask AI questions about its content.</p>
      </div>

      <form onSubmit={handleUpload}>
        <div className="pdf-upload-control">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setError("");
            }}
            disabled={uploading}
          />

          <button type="submit" disabled={uploading || !file}>
            {uploading ? "Processing PDF..." : "Upload PDF"}
          </button>
        </div>
      </form>

      {document && (
        <div className="pdf-document-success">
          <strong>PDF processed successfully!</strong>
          <p>{document.filename}</p>
          <span>
            {document.totalPages} pages · {document.totalChunks} text chunks
          </span>
        </div>
      )}

      <form onSubmit={handleAskQuestion} className="pdf-question-form">
        <label htmlFor={`pdf-question-${taskId}`}>
          Ask a question about this task's uploaded PDFs
        </label>

        <textarea
          id={`pdf-question-${taskId}`}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Example: What is the main objective of this document?"
          rows={3}
          maxLength={2000}
          disabled={asking}
        />

        <button
          type="submit"
          disabled={asking || !question.trim()}
        >
          {asking ? "AI is thinking..." : "Ask AI"}
        </button>
      </form>

      {error && (
        <p className="pdf-assistant-error" role="alert">
          {error}
        </p>
      )}

      {answer && (
        <div className="pdf-answer">
          <h4>AI Answer</h4>
          <p>{answer}</p>

          {sources.length > 0 && (
            <div className="pdf-sources">
              <h4>Sources</h4>

              {sources.map((source, index) => (
                <div
                  className="pdf-source-item"
                  key={`${source.filename}-${source.pageNumber}-${index}`}
                >
                  <strong>{source.source}</strong>
                  <span>{source.filename}</span>
                  <span>Page {source.pageNumber}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default PdfAssistant;
