import type {
  ApiBerandaResponse,
  ApiGabungSesiResponse,
  ApiHasilLatihanResponse,
  ApiJawabLatihanResponse,
  ApiJawabSesiResponse,
  ApiLatihanKuis,
  ApiMulaiLatihanResponse,
  ApiPeringkatResponse,
  ApiPetakSesiResponse,
  ApiRebutPetakResponse,
  ApiSesiDetailResponse,
  ApiSiswa,
  ApiYakin,
} from '../types';

const TOKEN_KEY = 'dolan_mobile_token_v1';
const SISWA_KEY = 'dolan_mobile_siswa_v1';

const RAW_API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
const API_BASE = RAW_API_URL ? `${RAW_API_URL.replace(/\/+$/, '')}/api` : '/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredSiswa(): ApiSiswa | null {
  try {
    const raw = localStorage.getItem(SISWA_KEY);
    return raw ? (JSON.parse(raw) as ApiSiswa) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token: string, siswa: ApiSiswa): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(SISWA_KEY, JSON.stringify(siswa));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SISWA_KEY);
  } catch {
    // Ignore storage issues
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server DOLAN API. Pastikan backend API sedang berjalan.',
      0
    );
  }

  const json = (await response.json().catch(() => null)) as {
    data?: T;
    pesan?: string;
  } | null;

  if (response.status === 401 && token) {
    clearAuthSession();
    if (!window.location.pathname.startsWith('/masuk')) {
      window.location.assign('/masuk');
    }
  }

  if (!response.ok) {
    throw new ApiError(
      json?.pesan || `Permintaan gagal (${response.status})`,
      response.status
    );
  }

  return json?.data as T;
}

export const mobileApi = {
  async masuk(kodeKelas: string, nis: string): Promise<{ token: string; siswa: ApiSiswa }> {
    const res = await request<{ token: string; siswa: ApiSiswa }>('POST', '/mobile/masuk', {
      kodeKelas,
      nis,
    });
    saveAuthSession(res.token, res.siswa);
    return res;
  },

  async beranda(): Promise<ApiBerandaResponse> {
    const data = await request<ApiBerandaResponse>('GET', '/mobile/beranda');
    const token = getAuthToken();
    if (token && data.siswa) {
      saveAuthSession(token, data.siswa);
    }
    return data;
  },

  gabungSesi(kodeRoom: string): Promise<ApiGabungSesiResponse> {
    return request<ApiGabungSesiResponse>('POST', '/mobile/sesi/gabung', { kodeRoom });
  },

  detailSesi(sesiId: number): Promise<ApiSesiDetailResponse> {
    return request<ApiSesiDetailResponse>('GET', `/mobile/sesi/${sesiId}`);
  },

  jawabSesi(
    sesiId: number,
    payload: {
      soalId: number;
      opsiId?: number;
      isian?: string;
      waktuMs?: number;
      yakin?: ApiYakin;
    }
  ): Promise<ApiJawabSesiResponse> {
    return request<ApiJawabSesiResponse>('POST', `/mobile/sesi/${sesiId}/jawab`, payload);
  },

  petakSesi(sesiId: number): Promise<ApiPetakSesiResponse> {
    return request<ApiPetakSesiResponse>('GET', `/mobile/sesi/${sesiId}/petak`);
  },

  pilihPetak(
    sesiId: number,
    payload: { baris: number; kolom: number }
  ): Promise<ApiPetakSesiResponse> {
    return request<ApiPetakSesiResponse>('POST', `/mobile/sesi/${sesiId}/petak/pilih`, payload);
  },

  rebutPetak(
    sesiId: number,
    payload: {
      baris: number;
      kolom: number;
      soalId: number;
      opsiId?: number;
      isian?: string;
      waktuMs?: number;
      yakin?: ApiYakin;
    }
  ): Promise<ApiRebutPetakResponse> {
    return request<ApiRebutPetakResponse>('POST', `/mobile/sesi/${sesiId}/petak/rebut`, payload);
  },

  daftarLatihan(): Promise<ApiLatihanKuis[]> {
    return request<ApiLatihanKuis[]>('GET', '/mobile/latihan');
  },

  mulaiLatihan(kuisId: number): Promise<ApiMulaiLatihanResponse> {
    return request<ApiMulaiLatihanResponse>('POST', `/mobile/latihan/${kuisId}/mulai`);
  },

  jawabLatihan(
    percobaanId: number,
    payload: {
      soalId: number;
      opsiId?: number;
      isian?: string;
      waktuMs?: number;
      yakin?: ApiYakin;
    }
  ): Promise<ApiJawabLatihanResponse> {
    return request<ApiJawabLatihanResponse>(
      'POST',
      `/mobile/latihan/percobaan/${percobaanId}/jawab`,
      payload
    );
  },

  hasilLatihan(percobaanId: number): Promise<ApiHasilLatihanResponse> {
    return request<ApiHasilLatihanResponse>('GET', `/mobile/latihan/percobaan/${percobaanId}/hasil`);
  },

  peringkat(periode: 'minggu' | 'bulan' = 'minggu'): Promise<ApiPeringkatResponse> {
    return request<ApiPeringkatResponse>('GET', `/mobile/peringkat?periode=${periode}`);
  },
};
