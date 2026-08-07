import React, { useState, useRef } from 'react';
import { Mic, Square, Upload, FileAudio, Trash2, Volume2, AlertCircle, Video, Play, ExternalLink, Sparkles, Loader2, FileText, CheckCircle2 } from 'lucide-react';
import { Councillor, SessionInfo } from '../types';

interface AudioRecorderProps {
  onAudioReady: (base64Data: string | null, mimeType: string | null, fileName?: string) => void;
  onYoutubeUrlChange?: (url: string) => void;
  onTranscriptGenerated?: (notes: string) => void;
  audioFileName?: string;
  youtubeUrl?: string;
  councillors?: Councillor[];
  sessionInfo?: SessionInfo;
}

function getYoutubeVideoId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|live\/)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({
  onAudioReady,
  onYoutubeUrlChange,
  onTranscriptGenerated,
  audioFileName,
  youtubeUrl: initialYoutubeUrl = '',
  councillors = [],
  sessionInfo,
}) => {
  const [activeTab, setActiveTab] = useState<'youtube' | 'upload' | 'record'>('youtube');
  const [youtubeInput, setYoutubeInput] = useState(initialYoutubeUrl);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribeSuccessMsg, setTranscribeSuccessMsg] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string; mimeType: string } | null>(
    audioFileName ? { name: audioFileName, size: 'Áudio anexado', mimeType: 'audio/mp3' } : null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  const youtubeVideoId = getYoutubeVideoId(youtubeInput);

  const handleYoutubeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onYoutubeUrlChange) {
      onYoutubeUrlChange(youtubeInput.trim());
    }
  };

  const handleTranscribeYoutube = async () => {
    if (!youtubeInput || !youtubeInput.trim()) return;
    setIsTranscribing(true);
    setErrorMsg(null);
    setTranscribeSuccessMsg(null);

    try {
      const resp = await fetch('/api/transcribe-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtubeUrl: youtubeInput.trim(),
          councillors,
          sessionInfo,
        }),
      });

      const data = await resp.json();
      if (data.success && data.transcriptNotes) {
        if (onTranscriptGenerated) {
          onTranscriptGenerated(data.transcriptNotes);
        }
        setTranscribeSuccessMsg('Descrição completa e transcrição do áudio do vídeo do YouTube gerada com sucesso e inserida no campo Notas!');
      } else {
        setErrorMsg(data.error || 'Não foi possível transcrever o áudio do vídeo do YouTube.');
      }
    } catch (err: any) {
      setErrorMsg('Erro na comunicação com o servidor de IA: ' + err.message);
    } finally {
      setIsTranscribing(false);
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          onAudioReady(base64String, 'audio/mp3', `Gravacao_Sessao_${new Date().toISOString().slice(0, 10)}.mp3`);
          setFileDetails({
            name: `Gravacao_Ao_Vivo_${new Date().toLocaleTimeString().replace(/:/g, '-')}.mp3`,
            size: `${(audioBlob.size / (1024 * 1024)).toFixed(2)} MB`,
            mimeType: 'audio/mp3',
          });
        };
        reader.readAsDataURL(audioBlob);

        // stop stream tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(500);
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Erro ao acessar microfone:', err);
      setErrorMsg('Não foi possível acessar o microfone do navegador. Verifique as permissões.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 45 * 1024 * 1024) {
      setErrorMsg('Arquivo muito grande (máximo 45MB para envio direto via IA). Para vídeos e áudios longos, utilize o Link da Sessão no YouTube.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      const mimeType = file.type || 'audio/mp3';
      onAudioReady(base64String, mimeType, file.name);
      setFileDetails({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        mimeType: mimeType,
      });
    };
    reader.readAsDataURL(file);
  };

  const clearAudio = () => {
    onAudioReady(null, null);
    setFileDetails(null);
    setRecordingTime(0);
    setErrorMsg(null);
  };

  const clearYoutubeUrl = () => {
    setYoutubeInput('');
    if (onYoutubeUrlChange) onYoutubeUrlChange('');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-5 text-white shadow-md space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
        <label className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-blue-400 flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-blue-400" />
          Áudio e Transmissão em Vídeo da Sessão
        </label>

        {/* Option Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-700 text-xs sm:text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('youtube')}
            className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'youtube'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4 text-red-300" /> Link YouTube
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4 text-blue-300" /> Upload Arquivo
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('record')}
            className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'record'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mic className="w-4 h-4 text-emerald-300" /> Microfone
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-2.5 bg-red-500/20 border border-red-500/40 rounded text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: YOUTUBE LINK */}
      {activeTab === 'youtube' && (
        <div className="space-y-3 pt-1">
          <form onSubmit={handleYoutubeSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="url"
                value={youtubeInput}
                onChange={(e) => {
                  setYoutubeInput(e.target.value);
                  if (onYoutubeUrlChange) onYoutubeUrlChange(e.target.value);
                }}
                placeholder="Cole o link da sessão do YouTube (ex: https://www.youtube.com/watch?v=... ou https://youtu.be/...)"
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-red-500"
              />
            </div>
            {youtubeInput && (
              <button
                type="button"
                onClick={clearYoutubeUrl}
                className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold cursor-pointer transition-colors"
                title="Limpar link do YouTube"
              >
                Limpar
              </button>
            )}
          </form>

          {youtubeVideoId ? (
            <div className="bg-slate-900 border border-slate-700 rounded p-3 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-red-400 flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 fill-current" /> Vídeo da Transmissão Confirmado
                </span>
                <a
                  href={`https://www.youtube.com/watch?v=${youtubeVideoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-[10px]"
                >
                  Abrir no YouTube <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Responsive Iframe Embed */}
              <div className="aspect-video w-full rounded overflow-hidden bg-black border border-slate-800">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                  title="Transmissão da Sessão Plenária"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Action Button: Transcribe YouTube Video Audio */}
              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleTranscribeYoutube}
                  disabled={isTranscribing}
                  className="flex items-center justify-center gap-2 px-3.5 py-2 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded transition-all shadow-md cursor-pointer"
                >
                  {isTranscribing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      Transcrevendo Áudio do Vídeo do YouTube...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      Transcrever Áudio do Vídeo do YouTube (IA)
                    </>
                  )}
                </button>

                <span className="text-[10px] text-slate-400 font-mono">
                  ✓ Transcrição automática de falas e pronunciamentos
                </span>
              </div>

              {transcribeSuccessMsg && (
                <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 rounded text-emerald-200 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{transcribeSuccessMsg}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 bg-slate-900 border border-dashed border-slate-700 rounded text-center space-y-1">
              <Video className="w-6 h-6 text-red-400 mx-auto opacity-80" />
              <p className="text-xs text-slate-300 font-semibold">
                Transmissão da Sessão via YouTube da Câmara
              </p>
              <p className="text-[10px] text-slate-400">
                Cole o link do canal oficial ou da gravação ao vivo para vincular a gravação em vídeo à Ata.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: UPLOAD FILE */}
      {activeTab === 'upload' && (
        <div className="space-y-3 pt-1">
          {fileDetails ? (
            <div className="flex items-center justify-between bg-slate-900 p-3 rounded border border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <FileAudio className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-100 truncate max-w-xs sm:max-w-md">
                    {fileDetails.name}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Tamanho: {fileDetails.size} • Anexado para a IA Gemini
                  </p>
                </div>
              </div>

              <button
                onClick={clearAudio}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/20 rounded transition-colors cursor-pointer"
                title="Remover arquivo de áudio"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-5 bg-slate-900 border border-dashed border-slate-700 rounded hover:border-slate-500 transition-colors relative">
              <input
                type="file"
                accept="audio/*,video/*"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Upload className="w-6 h-6 text-blue-400" />
                <span className="text-xs font-bold text-slate-200">
                  Clique ou Arraste o Arquivo de Áudio / Vídeo da Sessão
                </span>
                <span className="text-[10px] text-slate-400">
                  Formatos aceitos: MP3, WAV, M4A, AAC, MP4, WEBM (até 45MB)
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RECORD MICROPHONE */}
      {activeTab === 'record' && (
        <div className="p-4 bg-slate-900 border border-dashed border-slate-700 rounded text-center space-y-3">
          {isRecording ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-red-400 font-mono text-sm font-bold animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                GRAVANDO MICROFONE: {formatTime(recordingTime)}
              </div>
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded transition-all cursor-pointer shadow-md"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Parar e Salvar Gravação
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                onClick={startRecording}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded transition-all shadow-sm cursor-pointer"
              >
                <Mic className="w-4 h-4 text-white" />
                Iniciar Gravação do Microfone
              </button>
              <p className="text-[10px] text-slate-400">
                Grave áudios diretamente do microfone durante a reunião plenária.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

