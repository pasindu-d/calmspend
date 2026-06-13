const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Loader2 } from 'lucide-react';

import { CATEGORIES } from '@/lib/categories';
import { format } from 'date-fns';

export default function VoiceInput({ onExtracted }) {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    setError('');
    setTranscript('');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream);
    mediaRef.current = mr;
    chunksRef.current = [];
    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    mr.onstop = handleStop;
    mr.start();
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRef.current && recording) {
      mediaRef.current.stop();
      mediaRef.current.stream.getTracks().forEach(t => t.stop());
      setRecording(false);
    }
  };

  const handleStop = async () => {
    setProcessing(true);
    const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
    const file = new File([blob], 'voice.webm', { type: 'audio/webm' });
    const { file_url } = await db.integrations.Core.UploadFile({ file });
    const text = await db.integrations.Core.TranscribeAudio({ audio_url: file_url });
    setTranscript(text);
    await parseExpenseFromText(text);
    setProcessing(false);
  };

  const parseExpenseFromText = async (text) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const categoryList = Object.keys(CATEGORIES).join(', ');
    const result = await db.integrations.Core.InvokeLLM({
      prompt: `Extract expense details from this voice input: "${text}". Today's date is ${today}. Return JSON with: amount (number), category (one of: ${categoryList}), note (short description), date (YYYY-MM-DD, use today if not mentioned). If you can't find an amount, return null for amount.`,
      response_json_schema: {
        type: 'object',
        properties: {
          amount: { type: 'number' },
          category: { type: 'string' },
          note: { type: 'string' },
          date: { type: 'string' },
        },
      },
    });
    if (result && result.amount) {
      onExtracted({ ...result, is_voice_input: true });
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Main mic button */}
      <div className="relative">
        <AnimatePresence>
          {recording && (
            <motion.div
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-red-400"
            />
          )}
        </AnimatePresence>
        <button
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          disabled={processing}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all ${
            recording
              ? 'bg-red-500 scale-110'
              : processing
              ? 'bg-muted'
              : 'bg-primary hover:scale-105'
          }`}
        >
          {processing ? (
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          ) : recording ? (
            <MicOff className="w-8 h-8 text-white" />
          ) : (
            <Mic className="w-8 h-8 text-white" />
          )}
        </button>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        {recording ? 'Release to stop recording...' :
         processing ? 'Processing your voice...' :
         'Hold to speak your expense'}
      </p>

      {transcript && (
        <div className="w-full bg-muted rounded-xl p-3">
          <p className="text-xs text-muted-foreground mb-1">Heard:</p>
          <p className="text-sm text-foreground italic">"{transcript}"</p>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}