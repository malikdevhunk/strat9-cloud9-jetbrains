import React, { useState } from "react";
import { Database, Upload, X, CheckCircle2, AlertCircle } from "lucide-react";
import { SAMPLE_GRID_JSON } from "../data/telemetryDataset";
import { parseGridTelemetry } from "../engine/analytics";
import type { GridImportResult } from "../types/telemetry";

interface GridImportModalProps {
  open: boolean;
  onClose: () => void;
  onImported: (result: GridImportResult) => void;
}

export const GridImportModal: React.FC<GridImportModalProps> = ({ open, onClose, onImported }) => {
  const [rawText, setRawText] = useState(SAMPLE_GRID_JSON);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleParse = () => {
    try {
      setError(null);
      const res = parseGridTelemetry(rawText);
      onImported(res);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(String(reader.result ?? ""));
      setError(null);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="tactical-panel w-full max-w-2xl rounded-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
              <Database className="h-3.5 w-3.5" />
              OFFICIAL GRID SCHEMA INGESTION
            </div>
            <h2 className="mt-2 text-lg font-bold text-white">Import GRID VALORANT Telemetry (JSON / JSONL)</h2>
            <p className="mt-1 text-xs text-slate-400">
              Drop a GRID Series State JSON or Event Stream JSONL file to instantly compute heatmaps, Operator sightlines, and Cloud9 Anti-Strats.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20">
            <Upload className="h-3.5 w-3.5" />
            Upload .json / .jsonl
            <input type="file" accept=".json,.jsonl,.txt" onChange={handleFile} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              setRawText(SAMPLE_GRID_JSON);
              setError(null);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
          >
            Load Sample VCT GRID Payload
          </button>
        </div>

        <textarea
          value={rawText}
          onChange={e => setRawText(e.target.value)}
          rows={11}
          spellCheck={false}
          className="font-mono-num mt-3 w-full rounded-xl border border-slate-700/80 bg-[#050810] p-3 text-xs text-sky-100 focus:border-sky-400 focus:outline-none"
        />

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleParse}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00AEEF] px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-300"
          >
            <CheckCircle2 className="h-4 w-4" />
            Parse &amp; Visualize Live
          </button>
        </div>
      </div>
    </div>
  );
};
