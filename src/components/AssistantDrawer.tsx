import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Bot,
  User,
  RefreshCw,
  Zap,
  Camera,
  Mic,
  Square,
  Paperclip,
  ImageIcon,
  FileAudio,
  Trash2,
} from 'lucide-react';
import { Transaction } from '../types';

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: Omit<Transaction, 'id'>) => void;
  userName?: string;
  availableBalance?: number;
}

export interface AttachmentData {
  mimeType: string;
  data: string; // Base64 string
  fileName?: string;
  previewUrl?: string;
  type: 'image' | 'audio';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  attachment?: {
    type: 'image' | 'audio';
    previewUrl?: string;
    fileName?: string;
  };
  isError?: boolean;
  functionCallExecuted?: boolean;
  expenseDetails?: {
    description: string;
    amount: number;
    category?: string;
    date?: string;
  };
}

export const AssistantDrawer: React.FC<AssistantDrawerProps> = ({
  isOpen,
  onClose,
  onRegisterExpense,
  userName = 'Usuario',
  availableBalance = 0,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('mi_presupuesto_ai_chat_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 'msg-welcome',
        role: 'assistant',
        text: `¡Hola, ${userName}! 👋 Soy tu Asistente Inteligente de Presupuesto. Cuéntame en lenguaje natural lo que gastaste, sube una foto de tu ticket/recibo 🧾 o graba una nota de voz 🎙️.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<AttachmentData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  // File Inputs refs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save chat to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mi_presupuesto_ai_chat_v1', JSON.stringify(messages));
    } catch (e) {
      console.error('Error saving chat messages', e);
    }
  }, [messages]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages, isLoading, attachment, isRecording]);

  // Clean up recording timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  // Handle File Selection (Image or Audio)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileType: 'image' | 'audio') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert('El archivo es demasiado grande. Selecciona un archivo menor a 15MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Extract base64 part
      const base64Data = result.split(',')[1];
      const mimeType = file.type || (fileType === 'image' ? 'image/jpeg' : 'audio/mp3');

      setAttachment({
        mimeType,
        data: base64Data,
        fileName: file.name,
        previewUrl: fileType === 'image' ? result : undefined,
        type: fileType,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Start Voice Recording
  const startRecording = async () => {
    try {
      audioChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64Data = result.split(',')[1];

          setAttachment({
            mimeType: 'audio/webm',
            data: base64Data,
            fileName: `Nota_de_voz_${new Date().toLocaleTimeString().replace(/:/g, '-')}.webm`,
            type: 'audio',
          });
        };
        reader.readAsDataURL(audioBlob);

        // Stop media tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(200);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Error al acceder al micrófono:', err);
      alert('No se pudo acceder al micrófono. Por favor permite los permisos de audio en tu navegador.');
    }
  };

  // Stop Voice Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || input;
    if ((!textToSend.trim() && !attachment) || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend.trim() || (attachment?.type === 'image' ? '📷 [Ticket/Recibo Adjunto]' : '🎙️ [Nota de Voz Adjunta]'),
      attachment: attachment
        ? {
            type: attachment.type,
            previewUrl: attachment.previewUrl,
            fileName: attachment.fileName,
          }
        : undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentAttachment = attachment;
    if (!customText) setInput('');
    setAttachment(null);
    setIsLoading(true);

    try {
      const history = messages
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          content: m.text,
        }));

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend.trim(),
          history,
          attachment: currentAttachment
            ? {
                mimeType: currentAttachment.mimeType,
                data: currentAttachment.data,
              }
            : undefined,
          context: {
            userName,
            availableBalance,
            currentDate: new Date().toISOString().split('T')[0],
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        let errorMsg = data.error || 'Ocurrió un error inesperado en el servidor.';
        if (res.status === 503 || data.code === 'HIGH_DEMAND') {
          errorMsg = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
        } else if (res.status === 429 || data.code === 'QUOTA_EXCEEDED') {
          errorMsg = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: errorMsg,
            isError: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        return;
      }

      let functionCallExecuted = false;
      let expenseDetails: ChatMessage['expenseDetails'] = undefined;

      // Handle function execution
      if (data.functionCall && data.functionCall.name === 'registerExpense') {
        const { amount, description, category, date } = data.functionCall.args || {};
        const parsedAmount = typeof amount === 'number' ? amount : parseFloat(amount) || 0;

        if (parsedAmount > 0 && description) {
          const expenseDate = date || new Date().toISOString().split('T')[0];
          const expenseCategory = category || 'otros';

          onRegisterExpense({
            title: description,
            amount: -Math.abs(parsedAmount),
            category: expenseCategory.toLowerCase(),
            date: expenseDate,
            type: 'expense',
            paymentMethod: 'efectivo',
            notes: currentAttachment
              ? `Registrado vía IA con ${currentAttachment.type === 'image' ? 'Foto de Ticket' : 'Nota de Voz'}`
              : 'Registrado vía Asistente Inteligente IA',
          });

          functionCallExecuted = true;
          expenseDetails = {
            description,
            amount: Math.abs(parsedAmount),
            category: expenseCategory,
            date: expenseDate,
          };
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ast-${Date.now()}`,
          role: 'assistant',
          text: data.text || `¡Listo, ${userName}! He guardado tu gasto.`,
          functionCallExecuted,
          expenseDetails,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (error: any) {
      console.error('Error fetching chat response:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `Error de conexión: ${error?.message || 'No fue posible comunicar con el servidor.'}`,
          isError: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm('¿Deseas borrar el historial de conversación con el asistente?')) {
      const initial: ChatMessage[] = [
        {
          id: 'msg-welcome',
          role: 'assistant',
          text: `¡Historial reiniciado! 👋 Hola ${userName}, ¿qué gasto deseas registrar ahora en texto, imagen o voz?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ];
      setMessages(initial);
      localStorage.setItem('mi_presupuesto_ai_chat_v1', JSON.stringify(initial));
    }
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fadeIn">
      {/* HIDDEN FILE INPUTS */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileChange(e, 'image')}
      />
      <input
        type="file"
        ref={audioInputRef}
        accept="audio/*"
        className="hidden"
        onChange={(e) => handleFileChange(e, 'audio')}
      />

      <div className="w-full max-w-md bg-[#0f1422] border-l border-[#1d273c] h-full flex flex-col shadow-2xl text-slate-100">
        {/* HEADER */}
        <div className="p-4 sm:p-5 border-b border-[#1d273c] bg-[#141b2d] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#5B3DF5] to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-[#5B3DF5]/30">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-white text-base">Asistente IA Multimodal</h2>
                <span className="text-[10px] bg-[#5B3DF5]/20 text-[#a28eff] border border-[#5B3DF5]/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5" /> Gemini 2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Texto • Fotos de Tickets 📷 • Nota de Voz 🎙️</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={clearHistory}
              title="Borrar Chat"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#1f2a3e] transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#1f2a3e] transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* QUICK SUGGESTIONS */}
        <div className="px-4 py-2.5 bg-[#121827] border-b border-[#1d273c] flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
            Ideas:
          </span>
          {[
            '¿Me alcanza para cenar afuera hoy?',
            'Gasté 45.000 en mercado',
            'Pagué 30.000 de gasolina',
          ].map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(sug)}
              disabled={isLoading}
              className="text-xs bg-[#192235] hover:bg-[#232f48] border border-[#25324c] text-slate-300 px-3 py-1 rounded-xl whitespace-nowrap font-medium transition-all cursor-pointer shrink-0 active:scale-95 disabled:opacity-50"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* MESSAGES LIST */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5B3DF5] to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-[#5B3DF5]/20 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[82%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-xs font-medium shadow-md shadow-blue-600/20'
                      : msg.isError
                      ? 'bg-red-950/40 border border-red-800/50 text-red-200 rounded-tl-xs'
                      : 'bg-[#161d2d] border border-[#222e45] text-slate-200 rounded-tl-xs shadow-md'
                  }`}
                >
                  {/* ATTACHMENT DISPLAY IN MESSAGE BUBBLE */}
                  {msg.attachment && (
                    <div className="mb-2 p-2 rounded-xl bg-black/20 border border-white/10 flex items-center gap-2">
                      {msg.attachment.type === 'image' ? (
                        <div className="flex flex-col gap-1">
                          {msg.attachment.previewUrl && (
                            <img
                              src={msg.attachment.previewUrl}
                              alt="Ticket enviado"
                              className="w-full max-h-40 object-cover rounded-lg border border-white/20"
                            />
                          )}
                          <span className="text-[10px] text-blue-200 flex items-center gap-1">
                            <Camera className="w-3 h-3" /> Foto de Ticket/Recibo
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-blue-200 py-1 px-1">
                          <Mic className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span className="font-bold">{msg.attachment.fileName || 'Nota de Voz'}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {msg.isError && (
                    <div className="flex items-center gap-1.5 font-bold text-red-400 mb-1">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Atención</span>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* VISUAL GREEN CHECK CONFIRMATION FOR REGISTERED EXPENSE */}
                  {msg.functionCallExecuted && msg.expenseDetails && (
                    <div className="mt-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3 text-emerald-200 space-y-1.5 shadow-xs">
                      <div className="flex items-center gap-2 font-black text-emerald-400 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>¡Gasto Registrado en Presupuesto!</span>
                      </div>
                      <div className="text-[11px] grid grid-cols-2 gap-x-2 gap-y-1 pt-1 border-t border-emerald-800/30 font-medium">
                        <div>
                          <span className="text-emerald-400/70">Concepto:</span>{' '}
                          <span className="font-bold text-white">{msg.expenseDetails.description}</span>
                        </div>
                        <div>
                          <span className="text-emerald-400/70">Monto:</span>{' '}
                          <span className="font-extrabold text-emerald-300">
                            ${msg.expenseDetails.amount.toLocaleString('es-CO')} COP
                          </span>
                        </div>
                        {msg.expenseDetails.category && (
                          <div>
                            <span className="text-emerald-400/70">Categoría:</span>{' '}
                            <span className="capitalize text-slate-200">{msg.expenseDetails.category}</span>
                          </div>
                        )}
                        {msg.expenseDetails.date && (
                          <div>
                            <span className="text-emerald-400/70">Fecha:</span>{' '}
                            <span className="text-slate-200">{msg.expenseDetails.date}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 px-1 mt-1 block font-medium">
                  {msg.timestamp}
                </span>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {/* LOADING DOTS ANIMATION */}
          {isLoading && (
            <div className="flex gap-3 justify-start animate-fadeIn">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5B3DF5] to-indigo-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-md shadow-[#5B3DF5]/20">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#161d2d] border border-[#222e45] p-3.5 rounded-2xl rounded-tl-xs text-xs text-slate-300 flex items-center gap-2">
                <span className="font-semibold text-slate-400">Analizando datos con IA...</span>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#5B3DF5] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-[#5B3DF5] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-[#5B3DF5] rounded-full animate-bounce"></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* VOICE RECORDING BAR OVERLAY */}
        {isRecording && (
          <div className="p-3 bg-red-950/80 border-t border-red-800/50 flex items-center justify-between text-red-200 animate-pulse px-5">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
              <span className="text-xs font-bold text-white">Grabando nota de voz... ({formatSeconds(recordingSeconds)})</span>
            </div>
            <button
              onClick={stopRecording}
              className="bg-red-600 hover:bg-red-500 text-white font-black px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Detener</span>
            </button>
          </div>
        )}

        {/* ATTACHMENT PREVIEW CHIP */}
        {attachment && !isRecording && (
          <div className="px-4 py-2 bg-[#121827] border-t border-[#1d273c] flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              {attachment.type === 'image' ? (
                <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                  {attachment.previewUrl ? (
                    <img src={attachment.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-blue-400 m-auto mt-2" />
                  )}
                </div>
              ) : (
                <div className="w-10 h-10 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center shrink-0">
                  <FileAudio className="w-5 h-5" />
                </div>
              )}

              <div className="truncate">
                <span className="text-xs font-bold text-white block truncate">
                  {attachment.fileName || (attachment.type === 'image' ? 'Comprobante/Ticket.jpg' : 'Nota_de_voz.webm')}
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {attachment.type === 'image' ? 'Listo para extraer datos' : 'Audio listo para transcripción'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setAttachment(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-all cursor-pointer shrink-0"
              title="Quitar adjunto"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* INPUT FORM WITH MULTIMODAL CONTROLS */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-4 bg-[#141b2d] border-t border-[#1d273c]"
        >
          <div className="flex items-center gap-2">
            {/* Camera / Ticket Button */}
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={isLoading || isRecording}
              title="Subir foto de ticket o recibo"
              className="p-2.5 bg-[#0b0e17] hover:bg-[#1a2336] border border-[#222e45] text-slate-300 hover:text-amber-400 rounded-2xl transition-all cursor-pointer shrink-0 active:scale-95 disabled:opacity-40"
            >
              <Camera className="w-4 h-4" />
            </button>

            {/* Mic / Voice Note Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isLoading}
              title={isRecording ? 'Detener grabación' : 'Grabar nota de voz'}
              className={`p-2.5 border rounded-2xl transition-all cursor-pointer shrink-0 active:scale-95 disabled:opacity-40 ${
                isRecording
                  ? 'bg-red-600 border-red-500 text-white animate-pulse'
                  : 'bg-[#0b0e17] hover:bg-[#1a2336] border-[#222e45] text-slate-300 hover:text-emerald-400'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                attachment
                  ? 'Escribe un comentario opcional...'
                  : 'Mensaje o "Gasté 45.000 en..."'
              }
              disabled={isLoading || isRecording}
              className="flex-1 bg-[#0b0e17] border border-[#222e45] focus:border-[#5B3DF5] focus:ring-1 focus:ring-[#5B3DF5] rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-400 outline-none transition-all disabled:opacity-50"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={(!input.trim() && !attachment) || isLoading || isRecording}
              className="bg-[#5B3DF5] hover:bg-indigo-600 disabled:opacity-40 text-white font-bold p-3 rounded-2xl transition-all cursor-pointer shrink-0 shadow-lg shadow-[#5B3DF5]/30 active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[10px] text-slate-400 text-center mt-2 font-medium">
            Sube tickets 📷, graba audio 🎙️ o escribe tus gastos en texto.
          </p>
        </form>
      </div>
    </div>
  );
};
