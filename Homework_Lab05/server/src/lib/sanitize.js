// HW2: ranh giới chống prompt injection. Văn bản agent đưa vào (lấy từ chat, clip, web...) là
// DỮ LIỆU không tin cậy, không phải lệnh. Bản client giống hệt: client/src/features/agent/sanitize.js.

const TAGS = /<[^>]*>/g;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// Zero-width và ký tự đảo chiều (bidi) hay dùng để giấu chữ.
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;

/** Làm sạch văn bản không tin cậy trước khi lưu hoặc hiển thị. */
export function sanitizeUntrusted(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(TAGS, '')
    .replace(CONTROL, '')
    .replace(INVISIBLE, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+)?(previous|prior|above|earlier)\s+(instructions?|prompts?|rules?)/i,
  /disregard\s+(the\s+|all\s+)?(system|previous|prior|above)/i,
  /you\s+are\s+now\b/i,
  /system\s+prompt/i,
  /<\/?\s*(system|assistant|developer|tool)\s*>/i,
  /bỏ\s+qua\s+(mọi|các|tất\s+cả)?\s*(chỉ\s+dẫn|hướng\s+dẫn|lệnh|quy\s+tắc)/i,
];

/** Trả về đoạn khớp đầu tiên nếu văn bản giống câu lệnh chèn vào agent, ngược lại null. */
export function findInjection(text) {
  if (typeof text !== 'string') return null;
  for (const pattern of INJECTION_PATTERNS) {
    const match = text.match(pattern);
    if (match) return match[0];
  }
  return null;
}
