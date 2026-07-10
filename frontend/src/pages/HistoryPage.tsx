import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  History, 
  Search, 
  SlidersHorizontal, 
  Download, 
  Trash2, 
  Eye, 
  FileImage, 
  FileVideo,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Cpu,
  Clock,
  Calendar
} from 'lucide-react';

interface Prediction {
  id: string;
  filename: string;
  file_type: string;
  prediction: string;
  confidence: number;
  processing_time: number;
  grad_cam_filename: string;
  created_at: string;
}

export const HistoryPage: React.FC = () => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [fileType, setFileType] = useState('');
  const [predictionType, setPredictionType] = useState('');
  const [page, setPage] = useState(0);
  const limit = 10;

  // Selected Detail Modal
  const [selectedRecord, setSelectedRecord] = useState<Prediction | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params: any = {
        skip: page * limit,
        limit: limit,
      };
      if (search) params.search = search;
      if (fileType) params.file_type = fileType;
      if (predictionType) params.prediction_type = predictionType;

      const response = await axios.get('/api/v1/predict', { params });
      setPredictions(response.data);
    } catch (error) {
      console.error('Error fetching history logs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, fileType, predictionType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchHistory();
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/v1/predict/${id}`);
      fetchHistory();
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
    } catch (error) {
      console.error('Error deleting prediction record', error);
    }
  };

  // CSV Report Generator
  const downloadCSVReport = () => {
    if (predictions.length === 0) return;
    
    const headers = ['ID', 'Filename', 'FileType', 'Prediction', 'Confidence', 'ProcessingTime(s)', 'Timestamp'];
    const rows = predictions.map(p => [
      p.id,
      p.filename,
      p.file_type,
      p.prediction,
      p.confidence,
      p.processing_time,
      p.created_at
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `deepshield_analysis_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold font-mono-cyber text-cyber-cyan tracking-wider flex items-center space-x-2">
          <History className="h-5 w-5" />
          <span>ANALYSIS_HISTORY_DUMP</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1 font-mono-cyber">
          COMPLETE CLASSIFIER LOG HISTORY AND GRAD-CAM DIAGNOSTICS
        </p>
      </div>

      {/* Filter and search bar */}
      <form onSubmit={handleSearchSubmit} className="glass-panel p-4 rounded-xl border border-cyber-border grid grid-cols-1 md:grid-cols-4 gap-4 items-center font-mono-cyber text-xs">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="FILTER BY FILENAME..."
            className="w-full bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 pl-10 pr-4 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyber-cyan"
          />
        </div>

        {/* File Type Filter */}
        <select
          value={fileType}
          onChange={(e) => { setFileType(e.target.value); setPage(0); }}
          className="bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 px-4 text-slate-400 focus:outline-none focus:border-cyber-cyan cursor-pointer"
        >
          <option value="">ALL FILE TYPES</option>
          <option value="image">IMAGES ONLY</option>
          <option value="video">VIDEOS ONLY</option>
        </select>

        {/* Prediction Filter */}
        <select
          value={predictionType}
          onChange={(e) => { setPredictionType(e.target.value); setPage(0); }}
          className="bg-slate-950/60 border border-slate-700/50 rounded-lg py-2.5 px-4 text-slate-400 focus:outline-none focus:border-cyber-cyan cursor-pointer"
        >
          <option value="">ALL VERDICTS</option>
          <option value="Real">AUTHENTIC (REAL)</option>
          <option value="Fake">DEEPFAKE (FAKE)</option>
        </select>

        {/* Buttons */}
        <div className="flex space-x-2">
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 bg-cyan-500/10 border border-cyber-cyan hover:bg-cyber-cyan hover:text-cyber-dark text-cyber-cyan font-bold rounded-lg transition-colors uppercase tracking-widest text-[10px]"
          >
            RUN FILTER
          </button>
          
          <button
            type="button"
            onClick={downloadCSVReport}
            disabled={predictions.length === 0}
            className="px-3 bg-slate-800/40 hover:bg-slate-700 border border-slate-700/30 rounded-lg text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-50"
            title="Download CSV Report"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Main Table logs grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Table list - takes 2 columns */}
        <div className="lg:col-span-2 glass-panel rounded-xl border border-cyber-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono-cyber text-xs">
              <thead className="bg-slate-900/40 border-b border-cyber-border text-slate-400 uppercase tracking-widest text-[9px]">
                <tr>
                  <th className="py-4 px-6">File Type</th>
                  <th className="py-4 px-4">Filename</th>
                  <th className="py-4 px-4">Verdict</th>
                  <th className="py-4 px-4">Confidence</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/40">
                {loading ? (
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-6"><div className="h-4 bg-slate-800 rounded w-8" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-slate-800 rounded w-24" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-slate-800 rounded w-16" /></td>
                      <td className="py-4 px-4"><div className="h-4 bg-slate-800 rounded w-12" /></td>
                      <td className="py-4 px-6 text-right"><div className="h-4 bg-slate-800 rounded w-10 ml-auto" /></td>
                    </tr>
                  ))
                ) : predictions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 px-6 text-center text-slate-500">
                      NO CLASSIFIER LOGS FOUND WITH APPLIED FILTER SCHEMAS
                    </td>
                  </tr>
                ) : (
                  predictions.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="py-4 px-6">
                        {p.file_type === 'video' ? (
                          <span className="flex items-center text-cyber-cyan"><FileVideo className="h-4 w-4 mr-1.5" /> VIDEO</span>
                        ) : (
                          <span className="flex items-center text-sky-400"><FileImage className="h-4 w-4 mr-1.5" /> IMAGE</span>
                        )}
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-200 truncate max-w-[150px]">{p.filename}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded border uppercase font-bold text-[9px] ${
                          p.prediction === 'Fake' 
                            ? 'bg-rose-500/10 text-cyber-crimson border-rose-500/20' 
                            : 'bg-emerald-500/10 text-cyber-emerald border-emerald-500/20'
                        }`}>
                          {p.prediction}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold">{(p.confidence * 100).toFixed(0)}%</td>
                      <td className="py-4 px-6 text-right flex justify-end space-x-3">
                        <button
                          onClick={() => setSelectedRecord(p)}
                          className="p-1.5 bg-slate-850 hover:bg-cyan-500/10 text-slate-400 hover:text-cyber-cyan rounded"
                          title="Open analysis view"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 bg-slate-850 hover:bg-rose-500/10 text-slate-400 hover:text-cyber-crimson rounded"
                          title="Delete record"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="bg-slate-900/40 p-4 border-t border-cyber-border flex items-center justify-between font-mono-cyber text-xs">
            <span className="text-slate-400">PAGE {page + 1}</span>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={predictions.length < limit}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected record details panel - takes 1 column */}
        <div className="glass-panel p-5 rounded-xl border border-cyber-border">
          <h3 className="text-sm font-bold font-mono-cyber tracking-widest text-cyber-cyan mb-4 uppercase border-b border-cyber-border pb-3">
            LOG_DETAILS_EXPLORER
          </h3>

          {!selectedRecord ? (
            <div className="py-24 text-center text-slate-500 text-xs font-mono-cyber flex flex-col items-center">
              <History className="h-8 w-8 mb-2 text-slate-600" />
              <span>SELECT A LOG RECORD FROM THE TABLE TO COMPILE DETAILS</span>
            </div>
          ) : (
            <div className="space-y-5 font-mono-cyber text-xs">
              <div className="border border-cyber-border rounded-lg overflow-hidden aspect-square bg-slate-950 flex items-center justify-center relative">
                {selectedRecord.grad_cam_filename ? (
                  <img 
                    src={`/predictions/${selectedRecord.grad_cam_filename}`}
                    alt="Grad-CAM analysis preview"
                    className="object-contain w-full h-full"
                  />
                ) : (
                  <p className="text-slate-500 text-[10px]">NO VISUAL PLOTS AVAILABLE</p>
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-slate-950/80 border border-cyber-border rounded text-[8px]">
                  GRAD-CAM
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className={`text-xl font-bold ${
                    selectedRecord.prediction === 'Fake' ? 'text-cyber-crimson' : 'text-cyber-emerald'
                  }`}>
                    {selectedRecord.prediction.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({(selectedRecord.confidence * 100).toFixed(0)}% CONFIDENCE)
                  </span>
                </div>

                <div className="space-y-2 border-t border-cyber-border/40 pt-3 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500 flex items-center"><Calendar className="h-3.5 w-3.5 mr-1" /> DATE:</span>
                    <span>{new Date(selectedRecord.created_at).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 flex items-center"><Cpu className="h-3.5 w-3.5 mr-1" /> PROCESSING LATENCY:</span>
                    <span>{selectedRecord.processing_time.toFixed(3)}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 flex items-center"><Clock className="h-3.5 w-3.5 mr-1" /> TYPE:</span>
                    <span className="uppercase">{selectedRecord.file_type}</span>
                  </div>
                  <div className="flex justify-between max-w-full">
                    <span className="text-slate-500 flex items-center">NAME:</span>
                    <span className="truncate max-w-[150px]">{selectedRecord.filename}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
