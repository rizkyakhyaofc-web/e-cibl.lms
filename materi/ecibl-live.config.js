/* Sambungan Supabase untuk mode live E-CIBL (kerja bareng kelompok).
   Letakkan berkas ini di folder yang sama dengan lkm-1.html sampai lkm-7.html dan pantau-kelas.html.
   Isi url dan anonKey dari Supabase: tombol Connect di dasbor proyek, atau Project Settings > API Keys.
   Biarkan kosong bila belum memakai Supabase: semua LKM tetap bekerja offline. */
window.ECIBL_LIVE_CONFIG = window.ECIBL_LIVE_CONFIG || {
  url: '',          // contoh: 'https://abcdefghijkl.supabase.co'
  anonKey: '',      // kunci publik: "anon" (eyJ...) atau "publishable" (sb_publishable_...). Jangan pakai service_role atau secret.
  table: 'ecibl_jawaban',
  jedaSimpan: 1200, // milidetik menunggu setelah siswa berhenti mengetik sebelum isian dikirim
  tautan: {}        // opsional, untuk layar pantau bila alamat LKM di website berbeda, misalnya { 'lkm-2': 'https://websiteku.sch.id/lkm-2' }
};
