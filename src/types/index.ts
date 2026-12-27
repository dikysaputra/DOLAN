export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type BloomLevel = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';

export type ConfidenceLevel = 'Ragu' | 'Cukup yakin' | 'Yakin';

export type GameMode = 'speed-clash' | 'rebut-sawah';

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export interface Question {
  id: string;
  subject: string;
  chapter: string;
  text: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanation: string;
  hint?: string;
  bloom: BloomLevel;
  durationSec: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  nickname: string;
  initials: string;
  nis: string;
  className: string;
  school: string;
  weeklyPoints: number;
  weeklyDelta: string;
  totalPoints: number;
  rank: number;
  totalStudents: number;
  accuracy: number;
  streakDays: number;
  sessionsPlayed: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  className: string;
  points: number;
  monthlyPoints?: number;
  rankChange?: number;
  accuracy: number;
  streakDays: number;
  isCurrentUser?: boolean;
}

export interface PracticeModule {
  id: string;
  title: string;
  shortTitle?: string;
  shortCode?: string;
  subject: string;
  chapterLabel: string;
  levelRange?: string;
  totalQuestions: number;
  completedQuestions: number;
  bestScore?: number;
  statusLabel: string;
  questionIds: string[];
  accentColor: 'blue' | 'teal' | 'orange' | 'amber';
}

export interface LiveRoom {
  code: string;
  mode: GameMode;
  title: string;
  subject: string;
  chapter: string;
  teacherName: string;
  joinedCount: number;
  questionIds: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  targetPath?: string;
}

export type TeamId = 'A' | 'B' | 'C' | 'D';

export interface TeamInfo {
  id: TeamId;
  name: string;
  shortLabel: string;
  colorHex: string;
  bgClass: string;
  textClass: string;
  captainName: string;
  memberCount: number;
  score: number;
}

export interface GridTile {
  row: number;
  col: number;
  coordLabel: string;
  points: number;
  owner: TeamId | null;
  lockedByTeam?: TeamId | null;
  isLumbung?: boolean;
}

// --- API DTOs (DOLAN REST API) ---

export type ApiQuestionType = 'pilihan_ganda' | 'benar_salah' | 'isian';
export type ApiYakin = 'ragu' | 'cukup' | 'yakin';

export interface ApiSiswa {
  id: number;
  nama: string;
  kelas: string;
  tim: TeamId;
}

export interface ApiSesiBerlangsung {
  id: number;
  nama: string;
  template: 'speed_clash' | 'rebut_sawah';
  mode: 'latihan' | 'arena';
  kodeRoom: string;
  mulaiAt: string | null;
  kuisJudul: string;
}

export interface ApiBerandaResponse {
  siswa: ApiSiswa;
  sesiBerlangsung: ApiSesiBerlangsung[];
  statistik: {
    jumlahJawaban: number;
    akurasi: number;
    latihanSelesai: number;
    sesiDiikuti: number;
    poinSesi: number;
  };
  latihanTerakhir: Array<{
    percobaanId: number;
    kuisId: number;
    kuisJudul: string;
    skor: number | null;
    mulaiAt: string;
    selesaiAt: string | null;
  }>;
}

export interface ApiLatihanKuis {
  id: number;
  judul: string;
  mapel: string;
  bab: string | null;
  kelasSasaran: string | null;
  jumlahSoal: number;
  skorTerakhir: number | null;
}

export interface ApiOpsiSiswa {
  id: number;
  huruf: OptionKey;
  teks: string;
}

export interface ApiSoalSiswa {
  id: number;
  tipe: ApiQuestionType;
  teks: string;
  bloom: BloomLevel;
  durasiDetik: number;
  opsi: ApiOpsiSiswa[];
}

export interface ApiMulaiLatihanResponse {
  percobaanId: number;
  kuisId: number;
  kuisJudul: string;
  soal: ApiSoalSiswa[];
}

export interface ApiJawabLatihanResponse {
  benar: boolean;
  kunciHuruf: OptionKey | null;
  kunciTeks: string;
  pembahasan: string | null;
  poin: number;
  percobaanSelesai: boolean;
}

export interface ApiHasilLatihanResponse {
  percobaanId: number;
  kuisId: number;
  kuisJudul: string;
  skor: number;
  selesai: boolean;
  jumlahSoal: number;
  jumlahDijawab: number;
  jumlahBenar: number;
  akurasi: number;
  akurasiBloom: Record<string, number>;
  nomorSalah: number[];
  belumDijawab: number[];
}

export interface ApiPeringkatResponse {
  periode: 'minggu' | 'bulan';
  siswa: Array<{
    peringkat: number;
    id: number;
    nama: string;
    tim: TeamId;
    poin: number;
    saya: boolean;
  }>;
  tim: Array<{
    peringkat: number;
    tim: TeamId;
    poin: number;
    jumlahSiswa: number;
  }>;
}

export interface ApiSesiInfo {
  id: number;
  nama: string;
  template: 'speed_clash' | 'rebut_sawah';
  mode: 'latihan' | 'arena';
  status: 'terjadwal' | 'berlangsung' | 'selesai';
  kodeRoom: string;
  jumlahSoal: number;
  soalIndeks?: number;
  tampilJawaban?: boolean;
  kuisJudul: string;
  mapel?: string;
  bab?: string | null;
  guruNama?: string;
}

export interface ApiGabungSesiResponse {
  sesi: ApiSesiInfo;
  peserta: { tim: TeamId; poin: number };
}

export interface ApiSesiDetailResponse {
  sesi: ApiSesiInfo;
  peserta: { tim: TeamId; poin: number };
  daftarPeserta: Array<{
    siswaId: number;
    nama: string;
    tim: TeamId;
    poin: number;
    tereliminasi: boolean;
  }>;
  soal: ApiSoalSiswa[];
  jawabanSaya: Array<{
    soalId: number;
    opsiId: number | null;
    isian: string | null;
    benar: boolean;
    waktuMs: number | null;
  }>;
}

export interface ApiJawabSesiResponse {
  benar: boolean;
  kunciHuruf: OptionKey | null;
  kunciTeks: string;
  pembahasan: string | null;
  poin: number;
  totalPoinSesi: number;
}

export interface ApiPetakRow {
  id: number;
  baris: number;
  kolom: number;
  nilai: number;
  timPemilik: TeamId | null;
  timKunci?: TeamId | null;
}

export interface ApiTimSkor {
  tim: TeamId;
  jumlahPetak: number;
  poinPetak: number;
  poinPeserta: number;
  jumlahAnggota: number;
}

export interface ApiPetakSesiResponse {
  petak: ApiPetakRow[];
  timSkor: ApiTimSkor[];
}

export interface ApiRebutPetakResponse {
  benar: boolean;
  kunciHuruf: OptionKey | null;
  kunciTeks: string;
  pembahasan: string | null;
  poinSoal: number;
  nilaiPetak: number;
  petakDirebut: boolean;
  semuaTerisi?: boolean;
  petak: ApiPetakRow[];
  timSkor: ApiTimSkor[];
}
