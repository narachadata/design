/* 자동 자막 — 목소리를 글로 (따로 도는 일꾼). 2026-12-12 팀장님 허락
   · 소리는 이 PC 안에서만 다룸 (밖으로 보내지 않음)
   · 처음 한 번만 음성 인식 파일(Whisper small, 약 250MB)을 받아 브라우저에 보관 → 다음부터는 바로
   · transformers.js 4.3.2 (Apache-2.0) · 모델 onnx-community/whisper-small (q8)
   받는 말: {type:'load'} · {type:'run', id, audio: Float32Array(16kHz 한 채널), lang}
   보내는 말: {type:'dl', p} 받는 중 · {type:'ready'} · {type:'out', id, text, chunks} · {type:'err', id, msg} */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
env.allowLocalModels = false;
env.useBrowserCache = true;
let asr = null;
const load = () => asr || (asr = pipeline('automatic-speech-recognition', 'onnx-community/whisper-small', {
  dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm',
  progress_callback: p => { if (p && (p.status === 'progress' || p.status === 'progress_total' || p.status === 'done')) postMessage({ type: 'dl', p: { status: p.status, file: p.file, loaded: p.loaded, total: p.total, progress: p.progress } }); }
}).catch(e => { asr = null; throw e; }));
onmessage = async e => {
  const m = e.data || {};
  try {
    if (m.type === 'load') { await load(); postMessage({ type: 'ready' }); return; }
    if (m.type === 'run') {
      const f = await load();
      const r = await f(m.audio, { language: m.lang || 'korean', task: 'transcribe', return_timestamps: true, no_repeat_ngram_size: 4 });
      postMessage({ type: 'out', id: m.id, text: r.text || '', chunks: (r.chunks || []).map(c => ({ text: c.text, ts: c.timestamp })) });
    }
  } catch (err) { postMessage({ type: 'err', id: m.id, msg: String((err && err.message) || err) }); }
};
