const anaEkran = document.getElementById("ana-ekran");
const oyunEkrani = document.getElementById("oyun-ekrani");
const baslaButonu = document.getElementById("basla-butonu");
const sesButonu = document.getElementById("ses-butonu");

const canvas = document.getElementById("oyunTuvali");
const ctx = canvas.getContext("2d");
const skorElementi = document.getElementById("skor");

const muzik = document.getElementById("arkaPlanMuzigi");
const toplamaSesi = document.getElementById("toplamaSesi");
const gameoverSesi = document.getElementById("gameoverSesi"); // Yeni eklenen
// Görseller
const sarkiciResim = new Image();
sarkiciResim.src = "sarkici.png";

const mikrofonResim = new Image();
mikrofonResim.src = "mikrofon.png";

// Oyun durumları
let oyunAktif = false;
let sesAcik = true;
let skor = 0;

let oyuncu = { x: 165, y: 490, genislik: 90, yukseklik: 105, hiz: 7 };
// Mikrofon hızı sabitlendi (artık hızlanmayacak, hep 4 hızında düşecek)
let mikrofon = { x: Math.random() * 350, y: 0, genislik: 35, yukseklik: 45, hiz: 4 };

let sagBasili = false;
let solBasili = false;

// Ana ekranda müziği başlatma
anaEkran.addEventListener("click", (e) => {
    if (e.target !== baslaButonu && sesAcik && muzik.paused) {
        muzik.volume = 0.8;
        muzik.play();
    }
});

// OYUNA BAŞLA butonuna basılınca
baslaButonu.addEventListener("click", () => {
    oyunuBaslat();
});

function oyunuBaslat() {
    anaEkran.classList.add("gizli");
    oyunEkrani.classList.remove("gizli");
    oyunAktif = true;
    skor = 0;
    skorElementi.textContent = skor;
    mikrofon.y = 0;
    mikrofon.x = Math.random() * (canvas.width - mikrofon.genislik);
    oyuncu.x = 165;

    if (sesAcik) {
        muzik.volume = 0.15;
        if (muzik.paused) muzik.play();
    }
    
    toplamaSesi.volume = 1.0;
    oyunDongusu();
}

// Klavye kontrolleri
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") sagBasili = true;
    if (e.key === "ArrowLeft") solBasili = true;
});

document.addEventListener("keyup", (e) => {
    e.preventDefault(); // Sayfa kaymasını önle
    if (e.key === "ArrowRight") sagBasili = false;
    if (e.key === "ArrowLeft") solBasili = false;
});

// Sesi aç/kapat butonu
sesButonu.addEventListener("click", () => {
    if (sesAcik) {
        muzik.pause();
        sesButonu.textContent = "🔇 Sesi Aç";
        sesAcik = false;
    } else {
        muzik.volume = 0.15;
        muzik.play();
        sesButonu.textContent = "🔊 Sesi Kapat";
        sesAcik = true;
    }
});

// Ana oyun döngüsü
function oyunDongusu() {
    if (!oyunAktif) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Şarkıcı hareketi
    if (sagBasili && oyuncu.x < canvas.width - oyuncu.genislik) oyuncu.x += oyuncu.hiz;
    if (solBasili && oyuncu.x > 0) oyuncu.x -= oyuncu.hiz;

    // Mikrofon düşüşü (Sabit hız)
    mikrofon.y += mikrofon.hiz;

    // Mikrofon yere düşerse OYUN BİTTİ (Game Over)
    if (mikrofon.y > canvas.height) {
        oyunAktif = false;
        oyunBittiEkraniGoster();
        return;
    }

    // Mikrofon yakalama kontrolü
    if (
        oyuncu.x < mikrofon.x + mikrofon.genislik &&
        oyuncu.x + oyuncu.genislik > mikrofon.x &&
        oyuncu.y < mikrofon.y + mikrofon.yukseklik &&
        oyuncu.y + oyuncu.yukseklik > mikrofon.y
    ) {
        skor++;
        skorElementi.textContent = skor;

        if (sesAcik) {
            toplamaSesi.currentTime = 0;
            toplamaSesi.play();
        }

        // Yeniden yukarıdan başlat (hız artmıyor, sabit kalıyor)
        mikrofon.y = 0;
        mikrofon.x = Math.random() * (canvas.width - mikrofon.genislik);
    }

    // Karakteri ve mikrofonu çiz
    ctx.drawImage(sarkiciResim, oyuncu.x, oyuncu.y, oyuncu.genislik, oyuncu.yukseklik);
    ctx.drawImage(mikrofonResim, mikrofon.x, mikrofon.y, mikrofon.genislik, mikrofon.yukseklik);

    requestAnimationFrame(oyunDongusu);
}

// Oyun bittiğinde ekrana "Tekrar Dene" butonu getiren fonksiyon
function oyunBittiEkraniGoster() {
    // Arka plan müziğini durdur
    muzik.pause();
    muzik.currentTime = 0;
    // Mikrofon kaçırıldığında Game Over sesi çalsın
    if (sesAcik) {
        gameoverSesi.currentTime = 0;
        gameoverSesi.play();
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ff4757";
    ctx.font = "bold 32px 'Segoe UI'";
    ctx.textAlign = "center";
    ctx.fillText("OYUN BİTTİ!", canvas.width / 2, canvas.height / 2 - 40);

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px 'Segoe UI'";
    ctx.fillText("Skorun: " + skor, canvas.width / 2, canvas.height / 2 + 10);

    // Tekrar Dene Butonu Alanı Çizimi
    ctx.fillStyle = "#ffa502";
    ctx.fillRect(canvas.width / 2 - 80, canvas.height / 2 + 45, 160, 45);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px 'Segoe UI'";
    ctx.fillText("Tekrar Dene", canvas.width / 2, canvas.height / 2 + 73);

    // Tıklama olayını yakalamak için canvas'a dinleyici ekle
    canvas.addEventListener("click", tekrarDeneTiklama);
}

function tekrarDeneTiklama(e) {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // "Tekrar Dene" butonunun koordinatlarına tıklandı mı kontrol et
    if (
        clickX >= canvas.width / 2 - 80 &&
        clickX <= canvas.width / 2 + 80 &&
        clickY >= canvas.height / 2 + 45 &&
        clickY <= canvas.height / 2 + 90
    ) {
        canvas.removeEventListener("click", tekrarDeneTiklama);
        oyunuBaslat();
    }
}