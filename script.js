const identitasForm = document.getElementById('identitasForm');
const klasifikasiForm = document.getElementById('klasifikasiForm');
const hasilKlasifikasi = document.getElementById('hasilKlasifikasi');
const tabelRiwayat = document.getElementById('tabelRiwayat');
const formIdentitas = document.getElementById('form-identitas');
const formPertanyaan = document.getElementById('form-pertanyaan');
const riwayatDiv = document.getElementById('riwayat');

let dataKeluarga = {};
let counter = 1;

// Simpan data identitas
identitasForm.addEventListener('submit', function (e) {
  e.preventDefault();

  dataKeluarga.kode = document.getElementById('kode_keluarga').value;
  dataKeluarga.kepala = document.getElementById('nama_kepala_keluarga').value;
  dataKeluarga.istri = document.getElementById('nama_istri').value;

  formIdentitas.classList.add('hidden');
  formPertanyaan.classList.remove('hidden');
});

// Kirim data ke backend Flask
klasifikasiForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const formData = new FormData(klasifikasiForm);

  // Ambil nilai radio dan select sesuai key backend
  const jsonData = {
    punya_anak_0_23_bulan: formData.get("anak0_23"),
    punya_anak_24_59_bulan: formData.get("anak24_59"),
    pus: formData.get("pus"),
    pus_hamil: formData.get("hamil"),
    tidak_punya_sumber_air_minum: formData.get("air"),
    tidak_punya_jamban_layak: formData.get("jamban"),
    terlalu_muda_istri_kurang_dari_20: formData.get("umur_muda"),
    terlalu_tua_istri_35_40: formData.get("umur_tua"),
    terlalu_dekat_jarak_anak: formData.get("anak_dekat"),
    terlalu_banyak_anak: formData.get("anak_banyak"),
    bukan_peserta_kb_modern: formData.get("kb"),
    jenis_pendampingan: formData.get("pendampingan")
  };

  // Validasi isian (optional)
  if (Object.values(jsonData).some(val => val === null || val === '')) {
    alert("Mohon isi semua pertanyaan terlebih dahulu!");
    return;
  }

  try {
    const response = await fetch("http://127.0.0.1:5000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(jsonData)
    });

    const result = await response.json();
    console.log(result); // Tambahkan ini

    if (result.error) {
      alert("Error dari server: " + result.error);
      return;
    }

    // Tampilkan hasil
    document.getElementById('kodeOut').textContent = dataKeluarga.kode;
    document.getElementById('kepalaOut').textContent = dataKeluarga.kepala;
    document.getElementById('istriOut').textContent = dataKeluarga.istri || "-";
    console.log("Menampilkan hasil ke statusRisiko...");
    document.getElementById('statusRisiko').textContent = `${result.risiko} (${result.probabilitas}%)`;
    console.log("Sudah ditampilkan.");

    hasilKlasifikasi.classList.remove('hidden');

    // Simpan hasil ke riwayat
    dataKeluarga.hasil = result.risiko;

  } catch (error) {
    alert("Terjadi kesalahan saat mengirim data ke server: " + error.message);
  }
});

// Simpan ke riwayat
document.getElementById('simpanRiwayat').addEventListener('click', function () {
  const row = document.createElement('tr');
  row.innerHTML = `
    <td>${counter}</td>
    <td>${dataKeluarga.kode}</td>
    <td>${dataKeluarga.kepala}</td>
    <td>${dataKeluarga.istri || '-'}</td>
    <td>${dataKeluarga.hasil}</td>
  `;
  tabelRiwayat.appendChild(row);
  counter++;
});

// Lihat riwayat
function showRiwayat() {
  formIdentitas.classList.add('hidden');
  formPertanyaan.classList.add('hidden');
  riwayatDiv.classList.remove('hidden');
  document.body.classList.add('hide-menu');
}

// Kembali ke form awal
function kembaliKeForm() {
  formIdentitas.classList.remove('hidden');
  formPertanyaan.classList.add('hidden');
  riwayatDiv.classList.add('hidden');
  document.body.classList.remove('hide-menu');
  identitasForm.reset();
  klasifikasiForm.reset();
  hasilKlasifikasi.classList.add('hidden');
}

// Filter pencarian riwayat
function searchRiwayat() {
  const input = document.getElementById('searchBox').value.toLowerCase();
  const rows = document.querySelectorAll('#tabelRiwayat tr');
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(input) ? '' : 'none';
  });
}
