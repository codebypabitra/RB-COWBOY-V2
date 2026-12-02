const DEFAULT_GAS_WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbxaelQVhgIyOlJk3dKBkG66Xdk7uJZFjeNcHg-OjtdiaFT8NlE0Gr7cRqeAMtsutaekWw/exec';

export const GAS_WEB_APP_URL = (
  import.meta.env.VITE_GAS_WEB_APP_URL || DEFAULT_GAS_WEB_APP_URL
).trim();

export const PPT_TEMPLATE_URL =
  'https://docs.google.com/presentation/d/1B4rz5M5U-V7qcySXisUqlYIv3D__50-gkGkBehU4xgg/edit?usp=sharing';

export interface BackendTeam {
  id: string;
  name: string;
  college: string;
  city: string;
  state: string;
  size: number;
  theme: string;
  ppt_link: string;
  abstract_url?: string;
  video_link: string;
  payment_transaction_id: string;
  receipt_url: string;
  team_profile_pic: string;
  allotted_lab: string | null;
  verification_status: string;
  created_at?: string;
  updated_at?: string;
}

export interface BackendMember {
  id: string;
  user_id?: string;
  team_id: string;
  role: 'lead' | 'm1' | 'm2' | 'm3' | 'm4' | string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  is_leader: boolean;
  profile_url: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface AdminTeamRecord extends BackendTeam {
  receipt_file_id?: string;
  receipt_drive_url?: string;
  players: BackendMember[];
}

export interface AdminOverviewStats {
  total_teams: number;
  total_participants: number;
  verified_count: number;
  pending_count: number;
  rejected_count: number;
  with_ppt_count: number;
  with_video_count: number;
  with_receipt_count: number;
  colleges_count: number;
  states_count: number;
}

export interface AdminOverviewResponse {
  stats: AdminOverviewStats;
  teams: AdminTeamRecord[];
  synced_at: string;
}

export function formatApiError(
  err: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err || fallback;
  if (err instanceof Error) return err.message || fallback;
  if (typeof err !== 'object') return fallback;
  const e = err as {
    response?: { data?: { error?: { message?: string }; detail?: string; message?: string } };
    data?: { error?: { message?: string }; detail?: string; message?: string };
    message?: string;
  };
  const data = e.response?.data || e.data;
  if (data) {
    if (data.error?.message) return data.error.message;
    if (data.detail) return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    if (data.message) return data.message;
  }
  return e.message || fallback;
}

export function extractGoogleDriveFileId(url: string): string {
  const m =
    url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : '';
}

export function resolveImageUrl(val?: string | null): string {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return '';
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
    const fileId = extractGoogleDriveFileId(trimmed);
    if (fileId) {
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
    }
  }
  return trimmed;
}

export async function callGasApi<T = Record<string, unknown>>(
  action: string,
  payload: Record<string, unknown> = {},
  token?: string | null
): Promise<T> {
  if (!GAS_WEB_APP_URL) {
    throw new Error('Backend service endpoint is not configured.');
  }

  // Send as text/plain to avoid CORS preflight
  const res = await fetch(GAS_WEB_APP_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action,
      ...(token ? { token } : {}),
      ...payload,
    }),
  });

  const text = await res.text();
  let json: { success?: boolean; data?: T; message?: string };
  try {
    json = JSON.parse(text);
  } catch {
    if (
      text.includes('You need access') ||
      text.includes('accounts.google.com') ||
      text.trim().startsWith('<')
    ) {
      throw new Error('Backend service access denied. Please contact the organizer.');
    }
    throw new Error(
      res.ok ? 'Unexpected response from server.' : `Request failed with status ${res.status}`
    );
  }

  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Backend request failed (${action})`);
  }

  return (json.data ?? (json as unknown as T)) as T;
}

export async function convertImageToWebp(file: Blob): Promise<Blob> {
  if (file.type === 'image/webp' && file.size <= 500 * 1024) return file;
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      URL.revokeObjectURL(url);
      try {
        const canvas = document.createElement('canvas');
        const maxDim = 1280;
        let w = img.naturalWidth || 800;
        let h = img.naturalHeight || 800;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const webpBlob = await new Promise<Blob | null>((res) =>
            canvas.toBlob(res, 'image/webp', 0.82)
          );
          if (webpBlob && webpBlob.size > 0) {
            const actualType = webpBlob.type || 'image/webp';
            const ext = actualType === 'image/png' ? 'png' : 'webp';
            resolve(
              new File([webpBlob], `image.${ext}`, {
                type: actualType,
                lastModified: Date.now(),
              })
            );
            return;
          }
        }
        resolve(file);
      } catch {
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx !== -1 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(blob);
  });
}

export async function uploadImageToDrive(
  file: Blob,
  fileName = 'image.webp',
  folderType: 'receipts' | 'avatars' = 'avatars',
  eventSlug?: string
): Promise<{ fileId: string; imageUrl: string; driveUrl: string; fileName: string }> {
  if (!file) throw new Error('No image file provided for upload');
  const processed = await convertImageToWebp(file);
  const actualMime = processed.type || 'image/webp';
  const ext =
    actualMime === 'image/png'
      ? '.png'
      : actualMime === 'image/jpeg'
      ? '.jpg'
      : '.webp';
  const baseName = fileName.replace(/\.(webp|png|jpe?g)$/i, '');
  const safeName = `${baseName}${ext}`;
  const base64 = await blobToBase64(processed);

  return callGasApi<{
    fileId: string;
    imageUrl: string;
    driveUrl: string;
    fileName: string;
  }>('uploadImage', {
    fileName: safeName,
    mimeType: actualMime,
    base64,
    folderType,
    ...(eventSlug ? { eventSlug } : {}),
  });
}

export async function uploadDocumentToDrive(
  file: File,
  fileName?: string,
  folderType: 'abstracts' | 'receipts' = 'abstracts',
  eventSlug?: string
): Promise<{ fileId: string; imageUrl: string; driveUrl: string; fileName: string }> {
  if (!file) throw new Error('No abstract file provided for upload');
  const safeName = (fileName || file.name || `abstract_${Date.now()}.pdf`).replace(
    /[^A-Za-z0-9._-]/g,
    '_'
  );
  const actualMime = file.type || 'application/pdf';
  const base64 = await blobToBase64(file);

  const payload = {
    fileName: safeName,
    mimeType: actualMime,
    base64,
    folderType,
    ...(eventSlug ? { eventSlug } : {}),
  };

  try {
    return await callGasApi<{
      fileId: string;
      imageUrl: string;
      driveUrl: string;
      fileName: string;
    }>(folderType === 'abstracts' ? 'uploadAbstract' : 'uploadImage', payload);
  } catch (err) {
    const msg = formatApiError(err, '');
    if (folderType === 'abstracts' && /unknown action/i.test(msg)) {
      return callGasApi<{
        fileId: string;
        imageUrl: string;
        driveUrl: string;
        fileName: string;
      }>('uploadImage', payload);
    }
    throw err;
  }
}
