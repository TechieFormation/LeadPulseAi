import React, { useState } from 'react';
import { X, Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api.ts';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
}) => {
  const [csvText, setCsvText] = useState('');
  const [defaultTag, setDefaultTag] = useState('Imported Leads');
  const [defaultOwner, setDefaultOwner] = useState('Alex Rivers');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    totalProcessed: number;
    imported: number;
    duplicates: number;
  } | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (typeof evt.target?.result === 'string') {
        setCsvText(evt.target.result);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!csvText.trim()) return;
    setIsProcessing(true);
    setResult(null);
    try {
      const res = await api.importCsv({
        csvText,
        defaultTags: defaultTag ? [defaultTag] : ['CSV Import'],
        defaultOwner,
      });
      setResult(res);
      onImportComplete();
    } catch (err: any) {
      alert(err.message || 'CSV Import failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const loadSampleCsv = () => {
    const sample = `Company,Contact,Email,Phone,Website,City,Category
Quantum Robotics,David Zhao,david@quantumrobotics.io,+1 (415) 555-9011,https://quantumrobotics.io,San Jose,Robotics & AI
NextLevel Media,Claire Dupont,claire@nextlevelmedia.co,+1 (212) 555-4422,https://nextlevelmedia.co,New York,Digital Media
Summit Ridge Bio,Dr. Alan Brody,abrody@summitridgebio.com,+1 (617) 555-7788,https://summitridgebio.com,Cambridge,Biotechnology
Apex Cloud Architects,Marcus Vance,marcus@apexcloudarchitects.io,+1 (415) 890-2134,https://apexcloudarchitects.io,San Francisco,DevOps`;
    setCsvText(sample);
  };

  return (
    <div
      id="csv-import-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-2xs"
    >
      <div
        id="csv-import-modal"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col"
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Import Leads via CSV</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto flex-1">
          <p className="text-slate-600">
            Paste raw CSV data or upload a <code>.csv</code> file. The system will automatically map common column names (Company, Contact, Email, Phone, Website, City, Category) and deduplicate against existing leads.
          </p>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 cursor-pointer font-semibold text-slate-700">
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Choose CSV File</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={loadSampleCsv}
              className="text-indigo-600 hover:underline font-semibold"
            >
              Load Sample CSV
            </button>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              CSV Content
            </label>
            <textarea
              id="textarea-csv-content"
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Company, Contact, Email, Phone, Website, City..."
              className="w-full font-mono text-[11px] p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Assign Tag
              </label>
              <input
                type="text"
                value={defaultTag}
                onChange={(e) => setDefaultTag(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Assign Owner
              </label>
              <input
                type="text"
                value={defaultOwner}
                onChange={(e) => setDefaultOwner(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200"
              />
            </div>
          </div>

          {result && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Import Complete!
              </div>
              <div>
                Imported: <strong>{result.imported}</strong> new leads
              </div>
              {result.duplicates > 0 && (
                <div className="text-amber-800">
                  Skipped <strong>{result.duplicates}</strong> existing duplicate leads.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {result ? 'Done' : 'Cancel'}
          </button>
          <button
            id="btn-csv-execute-import"
            onClick={handleImport}
            disabled={isProcessing || !csvText.trim()}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 shadow-2xs"
          >
            {isProcessing ? 'Processing...' : 'Run Import'}
          </button>
        </div>
      </div>
    </div>
  );
};
