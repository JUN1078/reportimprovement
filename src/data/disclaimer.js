// Single-page disclaimer content used across all report types
export const DISCLAIMER_HTML = `
<div class="page" style="font-size:11px; line-height:1.55; padding:32px 44px;">
  <div style="text-align:center; margin-bottom:20px;">
    <h2 style="font-size:16px; font-weight:800; color:#1e293b; margin:0;">DISCLAIMER & KETENTUAN PELAKSANAAN ASESMEN</h2>
    <p style="font-size:11px; color:#64748b; margin:4px 0 0;">Game-Based Psychological Assessment — Powered by Level Up & Anvesana Research Institute</p>
  </div>

  <div style="columns:2; column-gap:24px; font-size:10.5px; color:#334155;">

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">1. Tujuan Asesmen</strong></p>
    <p style="margin:0 0 10px; text-align:justify;">Asesmen ini dilaksanakan untuk tujuan pengukuran profil psikologis yang mencakup aspek kepribadian, kognitif, dan neuropsikologi. Hasil asesmen digunakan sebagai salah satu bahan pertimbangan dalam proses pengambilan keputusan organisasi (seleksi, penempatan, pengembangan, atau riset), dan bukan merupakan satu-satunya dasar keputusan.</p>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">2. Metode Pengukuran</strong></p>
    <p style="margin:0 0 10px; text-align:justify;">Asesmen menggunakan metode game-based assessment yang mengukur perilaku aktual peserta melalui interaksi langsung dengan permainan interaktif. Setiap game dirancang berdasarkan paradigma ilmiah yang telah tervalidasi dalam literatur psikologi eksperimental dan neuropsikologi, di antaranya: Balloon Analogue Risk Task (Lejuez et al., 2002), Emotion Recognition Task (Kessels et al., 2014; Ekman, 1992), Tower of Hanoi (Simon, 1975), Psychophysical Discrimination (Weber, 1834; Fechner, 1860), Motor Speed Paradigm (Salamone & Correa, 2024), Effort-Expenditure for Rewards Task (Treadway et al., 2009), serta Cattell-Horn-Carroll cognitive battery (Schneider & McGrew, 2018).</p>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">3. Sifat Hasil Asesmen</strong></p>
    <p style="margin:0 0 10px; text-align:justify;">Hasil asesmen yang disajikan dalam laporan ini merupakan indikator behavioral dan kecenderungan perilaku, bukan diagnosis klinis, medis, atau psikiatris. Skor yang ditampilkan mencerminkan performa peserta pada saat pelaksanaan asesmen dan dapat dipengaruhi oleh berbagai faktor situasional seperti kondisi fisik, emosional, dan lingkungan pengerjaan.</p>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">4. Sistem Skoring & Norma</strong></p>
    <p style="margin:0 0 10px; text-align:justify;">Skor disajikan dalam bentuk STEN (Standard Ten) yang diturunkan dari percentile rank menggunakan metode clinical half-rank (Capitani, 1997). Kelompok norma (batch) yang digunakan sebagai referensi adalah kelompok peserta asesmen pada periode pelaksanaan yang sama. Norma ini bersifat relatif terhadap batch dan dapat berbeda dari norma populasi umum.</p>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">5. Kepemilikan Data & Kerahasiaan Laporan</strong></p>
    <p style="margin:0 0 4px; text-align:justify;">Laporan hasil asesmen ini merupakan milik perusahaan/organisasi yang menggunakan jasa asesmen Level Up sebagai bagian dari proses rekrutmen, penempatan, atau pengembangan karyawan. Dalam model kerja sama ini:</p>
    <ul style="margin:0 0 10px; padding-left:14px;">
      <li style="margin-bottom:2px;">Perusahaan/organisasi selaku pengguna jasa asesmen adalah pemilik sah atas data dan laporan hasil asesmen.</li>
      <li style="margin-bottom:2px;">Level Up selaku penyedia jasa bertindak sebagai pemroses data.</li>
      <li style="margin-bottom:2px;">Laporan bersifat <strong>RAHASIA (CONFIDENTIAL)</strong> dan hanya ditujukan untuk pihak-pihak yang berwenang.</li>
      <li style="margin-bottom:2px;">Distribusi tanpa persetujuan tertulis merupakan pelanggaran etika profesional.</li>
      <li style="margin-bottom:2px;">Pengelolaan data sesuai UU No. 27 Tahun 2022 tentang Perlindungan Data Pribadi.</li>
    </ul>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">6. Keterbatasan (Limitations)</strong></p>
    <ul style="margin:0 0 10px; padding-left:14px;">
      <li style="margin-bottom:2px;">Hasil asesmen tidak dapat menggantikan penilaian klinis oleh psikolog atau profesional kesehatan mental.</li>
      <li style="margin-bottom:2px;">Skor mencerminkan performa pada satu titik waktu dan dapat berubah.</li>
      <li style="margin-bottom:2px;">Interpretasi harus dilakukan oleh profesional yang berkualifikasi dan dikontekstualisasikan dengan data lain.</li>
      <li style="margin-bottom:2px;">Perbedaan familiaritas terhadap perangkat digital dapat memengaruhi performa.</li>
    </ul>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">7. Persetujuan Peserta (Informed Consent)</strong></p>
    <p style="margin:0 0 4px; text-align:justify;">Dengan mengikuti asesmen ini, peserta menyatakan bahwa:</p>
    <ul style="margin:0 0 10px; padding-left:14px;">
      <li style="margin-bottom:2px;">Peserta telah menerima penjelasan mengenai tujuan, prosedur, dan penggunaan hasil asesmen.</li>
      <li style="margin-bottom:2px;">Peserta memahami asesmen merupakan bagian dari proses perusahaan/organisasi.</li>
      <li style="margin-bottom:2px;">Peserta mengerjakan tugas secara mandiri, jujur, dan tanpa bantuan pihak lain.</li>
      <li style="margin-bottom:2px;">Data asesmen akan diproses oleh Level Up dan diserahkan kepada perusahaan/organisasi.</li>
    </ul>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">8. Tanggung Jawab Perusahaan/Organisasi</strong></p>
    <ul style="margin:0 0 10px; padding-left:14px;">
      <li style="margin-bottom:2px;">Menggunakan hasil asesmen secara etis, proporsional, dan sesuai tujuan.</li>
      <li style="margin-bottom:2px;">Tidak menggunakan sebagai satu-satunya dasar pengambilan keputusan.</li>
      <li style="margin-bottom:2px;">Menjaga kerahasiaan laporan dan membatasi akses.</li>
      <li style="margin-bottom:2px;">Menyimpan dan memusnahkan data sesuai peraturan perlindungan data pribadi.</li>
    </ul>

    <p style="margin:0 0 6px;"><strong style="color:#1e293b;">9. Dasar Ilmiah & Referensi</strong></p>
    <p style="margin:0; font-size:9px; color:#64748b; text-align:justify;">
      Schneider & McGrew (2018). CHC theory of cognitive abilities. 4th ed. •
      Capitani (1997). Normative data and neuropsychological assessment. JCEN, 19(6). •
      Lejuez et al. (2002). BART. J. Exp. Psychol.: Applied, 8(2). •
      Kessels et al. (2014). Emotion Recognition Task. •
      Ekman (1992). Facial expressions of emotion. Psychological Science, 3(1). •
      Simon (1975). Functional equivalence. Cognitive Psychology, 7(2). •
      Treadway et al. (2009). EEfRT. PLoS ONE, 4(8). •
      Salamone & Correa (2024). Behavioral activation and effort-related decision making.
    </p>

  </div>

  <div style="margin-top:16px; padding-top:10px; border-top:1px solid #e2e8f0; text-align:center; font-size:9px; color:#94a3b8;">
    Dokumen ini merupakan bagian integral dari Laporan Hasil Asesmen Psikologis Berbasis Game dan berlaku untuk seluruh hasil yang tercantum dalam laporan.
  </div>
</div>
`;
