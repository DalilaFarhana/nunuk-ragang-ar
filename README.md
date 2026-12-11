# Nunuk Ragang AR — versi web ringan

Laman statik untuk No Book 3D Preview dan Scan Buku. Kedua-dua mod menggunakan 12 fail model yang sama; tiada pemilihan set model berdasarkan iPad, telefon atau komputer.

## Susunan folder

- `index.html`, `ar.html`, `viewer.html`: halaman utama, imbasan, dan pratonton.
- `scripts/`, `styles/`: tetapan, pemuatan model, kod cerita, dan gaya laman.
- `assets/models/`: satu fail `.glb.gz` setiap halaman. Jangan nyahmampatkan fail ini semasa menyalin laman.
- `assets/targets/`, `assets/pages/`, `assets/audio/`: sasaran imbasan, gambar buku, dan audio cerita.
- `libs/`: komponen Three.js dan MindAR yang diperlukan.
- `.nojekyll`: mengarahkan GitHub Pages menyajikan fail statik terus.

## GitHub Pages

1. Buat salinan sandaran repositori lama. Untuk mengekalkan link utama, gunakan repositori `DalilaFarhana/nunuk-ragang-ar` sedia ada. Untuk repositori baharu, pautannya akan berbeza.
2. Dalam GitHub Desktop, pilih **Repository → Show in Explorer**. Simpan fail web lama di luar repositori sebagai sandaran. **Kekalkan folder `.git` di tempatnya.** Salin **isi folder ini** ke akar repositori, supaya `index.html` berada terus di akar. Jangan salin ZIP atau seluruh folder ini sebagai satu folder tambahan. Fail Blender dan model sumber penuh tidak diperlukan untuk laman.
3. Dalam **Changes**, semak bahawa fail lama yang tidak diperlukan dikeluarkan daripada binaan, dan `assets/models/` mengandungi 12 fail `page-XX-r1.glb.gz`. Commit satu kali dan **Push origin**. Jika menggunakan repositori baharu, tetapkan GitHub Pages kepada branch `main` dan folder `/(root)`.
4. Tunggu GitHub Pages selesai. Buka halaman utama melalui HTTPS, semak No Book pada Halaman 1 dan 11, kemudian uji Scan Buku dengan buku sebenar. Untuk kamera, benarkan akses dalam pelayar. Gunakan Safari atau Chrome yang dikemas kini jika pelayar dalam aplikasi mesej menghalang kamera.

Folder web ini tidak memerlukan proses binaan atau pustaka CDN. Muat turun pertama masih bergantung pada sambungan; ia menggunakan cache HTTP yang tersedia untuk lawatan seterusnya. Sokongan Scan Buku bergantung pada kamera, WebGL dan WebAssembly pelayar.
