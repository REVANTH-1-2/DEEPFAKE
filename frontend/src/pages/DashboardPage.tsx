import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  UploadCloud, 
  FileImage, 
  FileVideo, 
  Cpu, 
  Clock, 
  ShieldCheck, 
  ShieldAlert, 
  UserCheck,
  Eye,
  Trash2,
  AlertTriangle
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

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  
  // Dashboard statistics
  const [stats, setStats] = useState({
    total: 0,
    real: 0,
    fake: 0,
    avgTime: 0.0
  });

  // Recent predictions
  const [recent, setRecent] = useState<Prediction[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  // File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  
  // Analysis Output Results
  const [analysisResult, setAnalysisResult] = useState<Prediction | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchDashboardData = async () => {
    try {
      const historyResponse = await axios.get('/api/v1/predict?limit=5');
      const allHistoryResponse = await axios.get('/api/v1/predict?limit=1000');
      
      const list: Prediction[] = allHistoryResponse.data;
      setRecent(historyResponse.data);
      
      // Calculate simple stats
      const total = list.length;
      const real = list.filter(p => p.prediction === 'Real').length;
      const fake = list.filter(p => p.prediction === 'Fake').length;
      const totalTime = list.reduce((sum, p) => sum + p.processing_time, 0);
      const avgTime = total > 0 ? totalTime / total : 0.0;

      setStats({ total, real, fake, avgTime });
    } catch (error) {
      console.error('Error fetching dashboard statistics', error);
    } finally {
      setLoadingRecent(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop events
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFileSelection(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png'].includes(ext || '');
    const isVideo = ['mp4', 'avi', 'mov'].includes(ext || '');

    if (!isImage && !isVideo) {
      setErrorMsg('Unsupported file format. Please upload JPG, PNG, MP4, AVI, or MOV.');
      return;
    }

    if (isImage && file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size exceeds 10MB limit.');
      return;
    }

    if (isVideo && file.size > 50 * 1024 * 1024) {
      setErrorMsg('Video size exceeds 50MB limit.');
      return;
    }

    setUploadFile(file);
    setErrorMsg('');
    setAnalysisResult(null);
  };

  // Run Inference upload task
  const runAnalysis = async () => {
    if (!uploadFile) return;
    setAnalyzing(true);
    setErrorMsg('');
    
    const ext = uploadFile.name.split('.').pop()?.toLowerCase() || '';
    const isImage = ['jpg', 'jpeg', 'png'].includes(ext);
    const endpoint = isImage ? '/api/v1/predict/image' : '/api/v1/predict/video';
    
    const formData = new FormData();
    formData.append('file', uploadFile);

    // Simulate cyber console logs during scanning
    const progressMessages = [
      'STAGING FILE PACKETS...',
      'SCANNING CONVOLUTIONAL CORE...',
      'LOCATING FACE GEOMETRY MATRIX...',
      'RUNNING PYTORCH INFERENCE NET...',
      'GENERATING GRAD-CAM WEIGHT HEATMAPS...'
    ];

    let msgIndex = 0;
    setStatusMessage(progressMessages[0]);
    
    const messageInterval = setInterval(() => {
      msgIndex = (msgIndex + 1) % progressMessages.length;
      setStatusMessage(progressMessages[msgIndex]);
    }, 1500);

    try {
      const response = await axios.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percent = progressEvent.total 
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total) 
            : 0;
          setUploadProgress(percent);
        }
      });
      
      clearInterval(messageInterval);
      setAnalysisResult(response.data);
      fetchDashboardData();
    } catch (err: any) {
      clearInterval(messageInterval);
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Analysis pipeline aborted due to computational runtime error.');
    } finally {
      setAnalyzing(false);
      setUploadFile(null);
      setUploadProgress(0);
      setStatusMessage('');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/v1/predict/${id}`);
      fetchDashboardData();
    } catch (err) {
      console.error('Error deleting prediction record', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="text-xl font-bold font-mono-cyber text-cyber-cyan tracking-wider flex items-center">
            OPERATOR_PORT: {user?.name.toUpperCase()}
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono-cyber">
            ACTIVE DEEP LEARNING CLASSIFIERS ON RETINA_NET FACE EXTRACTORS
          </p>
        </div>
        <div className="flex items-center space-x-2 font-mono-cyber text-xs border border-cyber-border px-3 py-1.5 rounded-lg bg-cyber-card">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-cyber-emerald">NETWORK_LINK_ESTABLISHED</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'TOTAL ANALYZED', value: stats.total, icon: Cpu, color: 'text-cyber-cyan' },
          { label: 'AUTHENTIC DETECTED', value: stats.real, icon: ShieldCheck, color: 'text-cyber-emerald' },
          { label: 'DEEPFAKES DETECTED', value: stats.fake, icon: ShieldAlert, color: 'text-cyber-crimson' },
          { label: 'AVG ANALYSIS LATENCY', value: `${stats.avgTime.toFixed(2)}s`, icon: Clock, color: 'text-sky-400' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel p-5 rounded-xl border border-cyber-border relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Icon className="h-20 w-20 text-slate-100" />
              </div>
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono-cyber">{stat.label}</span>
              <div className="flex items-center justify-between mt-2">
                <h3 className="text-2xl font-bold font-mono-cyber">{stat.value}</h3>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Central upload zone & results layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 columns: Drop zone or results visualization */}
        <div className="lg:col-span-2 space-y-6">
          {errorMsg && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start space-x-3 text-xs text-cyber-crimson font-mono-cyber">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!analysisResult && !analyzing && (
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`glass-panel p-10 rounded-2xl border border-dashed transition-all duration-300 text-center flex flex-col items-center justify-center min-h-[350px] relative ${
                dragActive ? 'border-cyber-cyan bg-cyber-cyan/5 scale-[0.99]' : 'border-cyber-border'
              }`}
            >
              <input
                type="file"
                id="file-upload"
                multiple={false}
                onChange={handleFileInput}
                className="hidden"
                accept=".jpg,.jpeg,.png,.mp4,.avi,.mov"
              />
              
              <div className="bg-cyan-500/5 p-4 rounded-full border border-cyan-500/10 mb-6">
                <UploadCloud className="h-10 w-10 text-cyber-cyan" />
              </div>

              <h3 className="text-lg font-bold font-mono-cyber uppercase tracking-wider">
                Load Media Payload
              </h3>
              
              <p className="text-xs text-slate-400 mt-2 max-w-sm">
                Drag & Drop or click to browse files. Supports JPG, PNG (up to 10MB) or MP4, AVI, MOV (up to 50MB).
              </p>

              <label 
                htmlFor="file-upload"
                className="mt-6 px-6 py-2.5 bg-cyan-500/10 border border-cyber-cyan hover:bg-cyber-cyan hover:text-cyber-dark text-cyber-cyan text-xs font-mono-cyber font-bold tracking-widest uppercase rounded-lg cursor-pointer transition-all duration-200"
              >
                SELECT PAYLOAD
              </label>

              {uploadFile && (
                <div className="mt-6 flex items-center space-x-3 bg-slate-900/60 border border-cyber-border px-4 py-2.5 rounded-xl text-xs max-w-md w-full">
                  {uploadFile.name.match(/\.(mp4|avi|mov)$/i) ? (
                    <FileVideo className="h-5 w-5 text-cyber-cyan" />
                  ) : (
                    <FileImage className="h-5 w-5 text-cyber-cyan" />
                  )}
                  <div className="flex-1 text-left truncate font-mono-cyber">
                    <p className="truncate text-slate-200">{uploadFile.name}</p>
                    <p className="text-[10px] text-slate-400">{(uploadFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                  <button
                    onClick={runAnalysis}
                    className="px-4 py-1.5 bg-cyber-cyan hover:bg-cyan-400 text-cyber-dark font-mono-cyber font-bold rounded-lg uppercase tracking-wider text-[10px] transition-colors"
                  >
                    RUN SCAN
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Analyzing state console */}
          {analyzing && (
            <div className="glass-panel p-10 rounded-2xl border border-cyber-border min-h-[350px] flex flex-col items-center justify-center relative overflow-hidden bg-slate-950/60">
              <div className="scan-line" />
              <Cpu className="h-12 w-12 text-cyber-cyan animate-spin mb-6" />
              <h4 className="text-sm font-bold font-mono-cyber tracking-widest text-cyber-cyan">
                {statusMessage}
              </h4>
              
              <div className="w-full max-w-md bg-slate-900/80 border border-cyber-border/40 rounded-full h-2 mt-6 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400 font-mono-cyber mt-2">
                UPLOAD: {uploadProgress}% COMPLETE
              </span>
            </div>
          )}

          {/* Prediction Results Visualizer */}
          {analysisResult && (
            <div className="glass-panel p-6 md:p-8 rounded-2xl border border-cyber-border space-y-6">
              <div className="flex items-center justify-between border-b border-cyber-border pb-4">
                <h3 className="text-base font-bold font-mono-cyber tracking-widest text-cyber-cyan">
                  ANALYSIS_REPORT_0x{analysisResult.id.substring(0, 8).toUpperCase()}
                </h3>
                <button
                  onClick={() => setAnalysisResult(null)}
                  className="text-xs font-mono-cyber text-slate-400 hover:text-slate-200"
                >
                  [CLEAR REPORT]
                </button>
              </div>

              {/* Grid visualizer side by side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* Visual Output */}
                <div className="relative border border-cyber-border rounded-xl overflow-hidden aspect-square bg-slate-950 flex items-center justify-center">
                  {analysisResult.grad_cam_filename ? (
                    <img 
                      src={`/predictions/${analysisResult.grad_cam_filename}`}
                      alt="Grad-CAM Hotspot Localization"
                      className="object-contain w-full h-full"
                    />
                  ) : (
                    <div className="text-center p-6">
                      <Cpu className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-mono-cyber">VISUAL GRAD-CAM MAP NOT PRODUCED</p>
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 bg-slate-950/80 border border-cyber-border px-3 py-1 rounded text-[10px] font-mono-cyber">
                    GRAD-CAM LOCALISED SPECTRUM
                  </div>
                </div>

                {/* Report parameters details */}
                <div className="space-y-5">
                  <div>
                    <span className="text-[10px] tracking-widest font-mono-cyber text-slate-400 uppercase">CLASSIFICATION</span>
                    <div className="flex items-center space-x-3 mt-1">
                      <span className={`text-3xl font-extrabold font-mono-cyber tracking-wider ${
                        analysisResult.prediction === 'Fake' ? 'text-cyber-crimson cyber-glow-crimson' : 'text-cyber-emerald cyber-glow-emerald'
                      }`}>
                        {analysisResult.prediction.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 border rounded text-xs font-mono-cyber font-semibold ${
                        analysisResult.prediction === 'Fake' ? 'bg-rose-500/10 text-cyber-crimson border-rose-500/20' : 'bg-emerald-500/10 text-cyber-emerald border-emerald-500/20'
                      }`}>
                        {(analysisResult.confidence * 100).toFixed(1)}% CONFIDENCE
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-cyber-border/40 py-4 font-mono-cyber text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400">LATENCY</span>
                      <p className="font-semibold text-slate-200 mt-0.5">{analysisResult.processing_time.toFixed(3)} seconds</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">FILE CLASS</span>
                      <p className="font-semibold text-slate-200 mt-0.5 uppercase">{analysisResult.file_type}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">SOURCE NAME</span>
                      <p className="font-semibold text-slate-200 mt-0.5 truncate max-w-[150px]">{analysisResult.filename}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">STATUS</span>
                      <p className="font-semibold text-cyber-emerald mt-0.5 flex items-center">
                        <UserCheck className="h-3.5 w-3.5 mr-1" /> CORE_VERIFIED
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-900/40 border border-cyber-border rounded-xl text-xs font-mono-cyber text-slate-400 leading-relaxed">
                    <h5 className="font-bold text-slate-300 flex items-center mb-1">
                      <Cpu className="h-4 w-4 mr-1.5 text-cyber-cyan" /> GRAD-CAM DIAGNOSTIC INFO
                    </h5>
                    Heatmap registers highest activation intensity in deep regions of interest. High confidence classification suggests {analysisResult.prediction === 'Fake' ? 'anomalous geometric distortions on facial contours.' : 'biometric integrity aligns with organic signatures.'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 1 column: Recent Uploads widget list */}
        <div className="space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col h-full">
            <h3 className="text-sm font-bold font-mono-cyber tracking-widest text-cyber-cyan mb-4 uppercase border-b border-cyber-border pb-3">
              TERMINAL_LOG_DUMP
            </h3>

            {loadingRecent ? (
              <div className="space-y-3 flex-1">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 bg-slate-800/10 border border-slate-700/10 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-slate-500 font-mono-cyber text-xs">
                <span>NO RECENT LOGS DETECTED</span>
              </div>
            ) : (
              <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar">
                {recent.map((record) => (
                  <div key={record.id} className="p-3 bg-slate-950/40 border border-cyber-border/40 rounded-xl flex items-center justify-between text-xs font-mono-cyber">
                    <div className="flex items-center space-x-3 overflow-hidden">
                      {record.file_type === 'video' ? (
                        <FileVideo className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                      ) : (
                        <FileImage className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                      )}
                      <div className="overflow-hidden">
                        <p className="truncate font-semibold text-slate-200">{record.filename}</p>
                        <span className={`inline-block px-1 py-0.5 text-[8px] rounded border uppercase font-bold mt-1 ${
                          record.prediction === 'Fake' 
                            ? 'bg-rose-500/10 text-cyber-crimson border-rose-500/20' 
                            : 'bg-emerald-500/10 text-cyber-emerald border-emerald-500/20'
                        }`}>
                          {record.prediction}: {(record.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 shrink-0">
                      {record.grad_cam_filename && (
                        <button
                          onClick={() => setAnalysisResult(record)}
                          className="p-1 text-slate-400 hover:text-cyber-cyan"
                          title="Open analysis view"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="p-1 text-slate-400 hover:text-cyber-crimson"
                        title="Delete log record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
