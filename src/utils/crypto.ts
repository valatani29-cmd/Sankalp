export async function sha256Hex(input: string): Promise<string> {
  const normalized = input.trim().toUpperCase();
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateActivationCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < bytes.length; i++) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  return `UPSC27-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function maskActivationCode(code: string): string {
  const cleaned = code.trim().toUpperCase();
  if (cleaned.length <= 6) return '••••••';
  return `${cleaned.slice(0, 6)}-••••-${cleaned.slice(-4)}`;
}

export function makeSafeId(prefix: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${Date.now()}_${hex}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

export function normalizeFingerprint(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, '-')
    .trim()
    .slice(0, 120);
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 960,
  maxChars = 220000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxChars && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > maxChars) {
          reject(new Error('Compressed screenshot is still too large. Please upload a smaller image.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function buildActivationEmailBody(params: {
  studentName: string;
  activationCode: string;
  paperLabel?: string;
}): string {
  return [
    `Dear ${params.studentName},`,
    '',
    'Your payment of Rs 199 has been verified and your single mock test entry pass is ready.',
    '',
    `Mock Test Unlocked: ${params.paperLabel || 'UPSC 2027 Mock Test'}`,
    'Fee Paid: Rs 199 (Single Attempt Pass)',
    `Your Activation Code: ${params.activationCode}`,
    '',
    'Pass Includes:',
    '- Full 2-hour timed examination (timer starts immediately when you enter the test)',
    '- Fresh non-repeating bilingual questions (English & Hindi)',
    '- Instant answer reveal & detailed explanation when an answer is wrong',
    '- Performance analytics, subject breakdown & downloadable report',
    '',
    'Visit the Payment Centre, sign in with your registered account, and redeem this code to unlock your mock test.',
    '',
    'Best wishes for UPSC 2027!',
    'Sankalp UPSC 2027 Examination Team',
  ].join('\n');
}
