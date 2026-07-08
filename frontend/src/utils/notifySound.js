/**
 * ════════════════════════════════════════════════════════════════
 *  🔔 เสียงแจ้งเตือนออเดอร์ใหม่ (หลังบ้าน)
 * ════════════════════════════════════════════════════════════════
 *  สังเคราะห์เสียง "ติ๊ง-ต่อง" ด้วย Web Audio API โดยตรง
 *  → ไม่ต้องมีไฟล์ mp3/wav ในโปรเจกต์ โหลดเร็ว และปรับโทนได้จากโค้ด
 *
 *  ข้อจำกัดของเบราว์เซอร์ (autoplay policy):
 *  เสียงจะเล่นได้หลังผู้ใช้มี interaction กับหน้าเว็บอย่างน้อย 1 ครั้ง
 *  (คลิก/แตะ/พิมพ์) — AdminLayout เรียก unlockAudio() ให้อัตโนมัติ
 *  ซึ่งในการใช้งานจริงพนักงานล็อกอินก่อนเสมอ จึงปลดล็อกตั้งแต่แรก
 * ════════════════════════════════════════════════════════════════
 */

const STORAGE_KEY = 'dineflow_sound';

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null; // เบราว์เซอร์เก่ามากที่ไม่มี Web Audio
    audioCtx = new AC();
  }
  return audioCtx;
}

/** ผู้ใช้เปิดเสียงแจ้งเตือนไว้หรือไม่ (ค่าเริ่มต้น: เปิด) */
export function isSoundEnabled() {
  return localStorage.getItem(STORAGE_KEY) !== 'off';
}

/** เปิด/ปิดเสียงแจ้งเตือน (จำค่าไว้ใน localStorage) */
export function setSoundEnabled(on) {
  localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
}

/** ปลุก AudioContext หลังผู้ใช้แตะหน้าจอครั้งแรก (ตามนโยบาย autoplay) */
export function unlockAudio() {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

/**
 * เล่นโน้ตหนึ่งตัวแบบมี envelope (เสียงค่อย ๆ จางเหมือนกระดิ่งจริง)
 * @param {AudioContext} ctx
 * @param {{freq:number, at:number, dur:number, gain?:number}} note
 */
function tone(ctx, { freq, at, dur, gain = 0.16 }) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.012); // attack สั้น ๆ กันเสียง "แตก"
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur); // จางแบบกระดิ่ง
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

/**
 * เสียงแจ้งเตือนออเดอร์ใหม่ — "ติ๊ง-ต่อง" 2 โน้ต (E6 → C6)
 * แต่ละโน้ตซ้อนเสียงต่ำอีกหนึ่ง octave เบา ๆ ให้กังวานเหมือนกริ่งหน้าร้าน
 */
export function playOrderChime() {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();

  const t = ctx.currentTime;
  tone(ctx, { freq: 1318.5, at: t, dur: 0.45 }); // ติ๊ง (E6)
  tone(ctx, { freq: 659.26, at: t, dur: 0.5, gain: 0.05 });
  tone(ctx, { freq: 1046.5, at: t + 0.18, dur: 0.7 }); // ต่อง (C6)
  tone(ctx, { freq: 523.25, at: t + 0.18, dur: 0.75, gain: 0.05 });
}
