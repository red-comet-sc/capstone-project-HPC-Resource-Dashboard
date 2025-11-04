import React, { useCallback, useMemo, useRef, useState } from "react";
import { Printer, FileText, Link as LinkIcon, Info, AlertCircle, CheckCircle2 } from "lucide-react";

const ROUTES = {
  "job-explorer": {
    label: "Job Explorer",
    buildPath: (params) => {
      const id = (params?.jobId || "").trim();
      return id ? `/job-explorer/${encodeURIComponent(id)}` : null;
    },
    requiresId: true,
  },
  "job-comparison": {
    label: "Job Comparison",
    buildPath: () => "/job-comparison",
    requiresId: false,
  },
  heatmaps: {
    label: "Heatmaps",
    buildPath: () => "/heatmaps",
    requiresId: false,
  },
};

const ExportPage = () => {
  const [target, setTarget] = useState("job-explorer");
  const [jobId, setJobId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const iframeRef = useRef(null);
  const [iframeKey, setIframeKey] = useState(0);

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const previewUrl = useMemo(() => {
    const def = ROUTES[target];
    const path = def.buildPath({ jobId });
    if (!path) return null;
    return `${origin}${path}?print=1`;
  }, [target, jobId, origin]);

  const handlePrint = useCallback(() => {
    setError("");
    const def = ROUTES[target];
    if (!def) return setError("Unknown target route.");
    if (def.requiresId && !jobId.trim()) return setError("Please enter a valid Job ID.");
    if (!previewUrl) return setError("Unable to build the target URL.");

    setBusy(true);
    setIframeKey((k) => k + 1); // reload
  }, [target, jobId, previewUrl]);

  /** Inject @media print CSS to remove overflow/height clipping for full-page print */
  const injectPrintStyles = (doc) => {
    if (!doc) return;
    const style = doc.createElement("style");
    style.setAttribute("data-injected-print", "1");
    style.textContent = `
      @media print {
        html, body, #root { height: auto !important; overflow: visible !important; }
        .app, .content { height: auto !important; max-height: none !important; overflow: visible !important; }
        [class*="h-screen"], [class*="min-h-screen"], [class*="overflow-auto"], [class*="overflow-y-auto"] {
          height: auto !important; min-height: 0 !important; overflow: visible !important;
        }
        .card, .chart, canvas, svg { break-inside: avoid; page-break-inside: avoid; }
      }
    `;
    doc.head.appendChild(style);
  };

  /** Expand collapsible sections & warm up rendering without changing animations */
  const expandAndWarmUp = (win, doc) => {
    doc.querySelectorAll("details").forEach((d) => (d.open = true));
    win.scrollTo(0, doc.body.scrollHeight);
    win.requestAnimationFrame(() => win.scrollTo(0, 0));
  };

  /**
   * Make canvas printable by snapshotting them to IMG on beforeprint, then restore afterprint.
   * This preserves the animated final state.
   */
  const injectCanvasPrintSnapshots = (win, doc) => {
    if (!win || !doc) return;

    const SNAP_ATTR = "data-canvas-snapshot";
    const ORIGINAL_ATTR = "data-canvas-original-index";

    const takeSnapshots = () =>
      new Promise((resolve) => {
        const raf = () => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve));
        raf();
      }).then(() => {
        const canvases = Array.from(doc.querySelectorAll("canvas"));
        canvases.forEach((cv, idx) => {
          try {
            const url = cv.toDataURL("image/png");
            const img = doc.createElement("img");
            img.src = url;
            img.style.maxWidth = "100%";
            img.style.height = "auto";
            img.setAttribute(SNAP_ATTR, "1");
            img.setAttribute(ORIGINAL_ATTR, String(idx));
            const rect = cv.getBoundingClientRect();
            if (rect.width && rect.height) {
              img.width = Math.round(rect.width);
              img.height = Math.round(rect.height);
            }
            cv.replaceWith(img);
          } catch {}
        });
      });

    const restoreCanvases = () => {
      const imgs = Array.from(doc.querySelectorAll(`img[${SNAP_ATTR}="1"]`));
      imgs.forEach((img) => {
        img.removeAttribute(SNAP_ATTR);
        img.removeAttribute(ORIGINAL_ATTR);
      });
    };

    const onBeforePrint = async () => {
      try {
        await takeSnapshots();
      } catch {}
    };
    const onAfterPrint = () => {
      try {
        restoreCanvases();
      } catch {}
    };

    win.addEventListener("beforeprint", onBeforePrint);
    win.addEventListener("afterprint", onAfterPrint);

    if (win.matchMedia) {
      const mq = win.matchMedia("print");
      const mqListener = (e) => {
        if (e.matches) onBeforePrint();
        else onAfterPrint();
      };
      try {
        mq.addEventListener ? mq.addEventListener("change", mqListener) : mq.addListener(mqListener);
      } catch {}
    }
  };

  /** Wait for the page to “settle” (height stable) before printing */
  const waitUntilSettledThenPrint = async (win, doc, { minWaitMs = 1600, pollMs = 250, stableTimes = 4 }) => {
    const start = performance.now();
    let last = -1;
    let stableCount = 0;

    if (doc?.fonts?.ready) {
      try {
        await doc.fonts.ready;
      } catch {}
    }
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    await sleep(minWaitMs);

    while (true) {
      const cur = doc.body.scrollHeight;
      if (cur === last) stableCount += 1;
      else {
        stableCount = 0;
        last = cur;
      }
      if (stableCount >= stableTimes) break;
      await sleep(pollMs);
      if (performance.now() - start > 15000) break;
    }

    win.focus();
    win.print();
  };

  const onIframeLoad = useCallback(async () => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument || win.document;
    if (!win || !doc) {
      setError("Cannot access iframe document.");
      setBusy(false);
      return;
    }

    try {
      injectPrintStyles(doc);
      expandAndWarmUp(win, doc);
      injectCanvasPrintSnapshots(win, doc);

      await waitUntilSettledThenPrint(win, doc, {
        minWaitMs: 1800,
        pollMs: 250,
        stableTimes: 4,
      });
    } catch (e) {
      setError(e?.message || "Failed to prepare print.");
    } finally {
      setBusy(false);
    }
  }, []);

  return (
    <>
      {/* Header */}
      <div className="header-container">
        <div className="header-text flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-600" />
          Export
        </div>
        <div className="header-info">
          <p className="p-info">Download your job data and generate custom reports.</p>
          <p className="p-info">
            Export job metrics, analysis, and recommendations in various formats for your records, presentations, or further analysis.
          </p>
        </div>
      </div>

      {/* Main card */}
      <div className="card mt-6 max-w-3xl w-full mx-auto gap-4 text-left">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a page to print as PDF</h3>

        {/* Form grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Target */}
          <label className="md:col-span-3 text-gray-700 font-medium">Target Page</label>
          <div className="md:col-span-9 flex items-center gap-3">
            <select
              className="border rounded-lg px-3 py-2 outline-none focus:ring w-64"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              disabled={busy}
            >
              {Object.entries(ROUTES).map(([key, def]) => (
                <option key={key} value={key}>
                  {def.label}
                </option>
              ))}
            </select>

            {ROUTES[target].requiresId && (
              <span className="text-xs rounded-md px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200">
                Job ID required
              </span>
            )}
          </div>

          {/* Job ID */}
          {ROUTES[target].requiresId && (
            <>
              <label className="md:col-span-3 text-gray-700 font-medium">Job ID</label>
              <div className="md:col-span-9">
                <input
                  type="text"
                  placeholder="Enter Job ID (required)"
                  className="border rounded-lg px-3 py-2 outline-none focus:ring w-full"
                  value={jobId}
                  onChange={(e) => setJobId(e.target.value)}
                  disabled={busy}
                />
              </div>
            </>
          )}

          {/* Preview URL */}
          <label className="md:col-span-3 text-gray-700 font-medium">Preview URL</label>
          <div className="md:col-span-9 flex items-center gap-2">
            <input
              type="text"
              className="border rounded-lg px-3 py-2 outline-none bg-gray-50 text-gray-600 flex-1"
              value={previewUrl || "—"}
              readOnly
            />
            {!!previewUrl && (
              <a
                className="link-text inline-flex items-center gap-1 text-sm"
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                title="Open preview in a new tab"
              >
                <LinkIcon className="w-4 h-4" />
                Open
              </a>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-2">
          <button
            className="btn btn-primary"
            onClick={handlePrint}
            disabled={busy}
            title="Open print dialog and save as PDF"
          >
            <Printer className="w-4 h-4" />
            {busy ? "Preparing..." : "Preview & Print"}
          </button>
          <span className="text-gray-500">Your browser's print dialog will open. Choose “Save as PDF”.</span>
        </div>

        {/* Error / Info */}
        {error ? (
          <div className="alert alert-danger mt-4" role="alert" aria-live="assertive">
            <AlertCircle className="w-5 h-5" />
            <div>
              <div className="font-semibold">Cannot prepare print</div>
              <div className="text-sm">{error}</div>
            </div>
          </div>
        ) : (
          <div className="alert alert-info mt-4">
            <Info className="w-5 h-5" />
            <div className="text-sm">
              <div className="font-semibold mb-0.5">Tip</div>
              <ul className="list-disc pl-5 space-y-1">
                {ROUTES[target].requiresId ? (
                  <li>This goal requires a valid <strong>Job ID</strong> to generate a preview and export.</li>
                ) : (
                  <li>This target does not require a Job ID and can be previewed and exported directly.</li>
                )}
              </ul>
            </div>
          </div>
        )}

        {/* Success hint (仅在不忙且无错时展示轻提示） */}
        {!busy && !error && previewUrl && (
          <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 mt-2">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm">Preview is ready. Click “Preview & Print” to save as PDF.</span>
          </div>
        )}
      </div>

      {/* Hidden iframe for print */}
      {previewUrl && (
        <iframe
          key={iframeKey}
          ref={iframeRef}
          src={previewUrl}
          onLoad={onIframeLoad}
          style={{
            width: "1280px",
            height: "2000px",
            opacity: 0,
            border: 0,
            position: "fixed",
            left: "-20000px",
            top: 0,
            pointerEvents: "none",
          }}
          aria-hidden="true"
          tabIndex={-1}
          title="print-frame"
        />
      )}
    </>
  );
};

export default ExportPage;
