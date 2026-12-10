// --- NAMA TAMU DINAMIS ---
const urlParams = new URLSearchParams(window.location.search);
const guest = urlParams.get('to');
if (guest) {
    document.getElementById('guestName').innerText = decodeURIComponent(guest);
}

// --- AUDIO PLAYER ---
const audio = document.getElementById('bgMusic');
const audioBtn = document.getElementById('audioBtn');
let isPlaying = false;

function toggleMusic() {
    if (isPlaying) {
        audio.pause();
        audioBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
        audioBtn.style.background = "rgba(171, 17, 29, 0.85)";
    } else {
        audio.play();
        audioBtn.innerHTML = '<i class="fa-solid fa-compact-disc fa-spin"></i>';
        audioBtn.style.background = "rgba(0,0,0,0.5)";
    }
    isPlaying = !isPlaying;
}

// Auto-play music on load (with fallback for first interaction)
function attemptAutoPlay() {
    audio.play().then(() => {
        isPlaying = true;
        audioBtn.innerHTML = '<i class="fa-solid fa-compact-disc fa-spin"></i>';
        audioBtn.style.background = "rgba(0,0,0,0.5)";
    }).catch(() => {
        // Browser blocked autoplay, wait for first interaction
        const playOnInteraction = () => {
            audio.play().then(() => {
                isPlaying = true;
                audioBtn.innerHTML = '<i class="fa-solid fa-compact-disc fa-spin"></i>';
                audioBtn.style.background = "rgba(0,0,0,0.5)";
            });
            document.removeEventListener('click', playOnInteraction);
            document.removeEventListener('touchstart', playOnInteraction);
        };
        document.addEventListener('click', playOnInteraction, { once: true });
        document.addEventListener('touchstart', playOnInteraction, { once: true });
    });
}

// Attempt autoplay when page loads
window.addEventListener('load', attemptAutoPlay);

// --- COUNTDOWN TIMER ---
const targetDate = new Date('2026-12-19T18:00:00').getTime();
setInterval(() => {
    const now = new Date().getTime();
    const distance = targetDate - now;
    if (distance > 0) {
        document.getElementById('days').innerText = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById('hours').innerText = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
    }
}, 1000);

// --- EFEK SALJU ---
const snowContainer = document.getElementById('snowContainer');
for (let i = 0; i < 25; i++) {
    const flake = document.createElement('div');
    flake.classList.add('snowflake');
    flake.innerHTML = '❄';
    flake.style.left = Math.random() * 100 + 'vw';
    flake.style.fontSize = (Math.random() * 12 + 10) + 'px';
    flake.style.animationDuration = (Math.random() * 5 + 5) + 's';
    flake.style.animationDelay = (Math.random() * 5) + 's';
    snowContainer.appendChild(flake);
}

/* =========================================
   FITUR BARU 1: SWIPE & CAROUSEL LAYAR
========================================= */
const slideIds = ['slide-opening', 'slide-event', 'slide-maps', 'slide-gallery', 'slide-rsvp'];
const navItems = document.querySelectorAll('.nav-item');

function switchSlide(targetId, navElement) {
    const slides = document.querySelectorAll('.slide-section');
    slides.forEach(slide => slide.classList.remove('active'));

    document.getElementById(targetId).classList.add('active');

    navItems.forEach(item => item.classList.remove('active'));
    navElement.classList.add('active');

    // Otomatis menggeser menu bawah ke tengah layar
    navElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

// Deteksi Sentuhan Jari
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;
const contentArea = document.querySelector('.content-area');

contentArea.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

contentArea.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    // Logika: Pastikan geseran horizontal lebih dominan daripada vertikal agar tidak mengganggu scroll atas-bawah
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        let currentIndex = slideIds.findIndex(id => document.getElementById(id).classList.contains('active'));

        if (deltaX < 0) {
            // Geser ke Kiri -> Pindah ke Menu Selanjutnya
            if (currentIndex < slideIds.length - 1) {
                switchSlide(slideIds[currentIndex + 1], navItems[currentIndex + 1]);
            }
        } else {
            // Geser ke Kanan -> Pindah ke Menu Sebelumnya
            if (currentIndex > 0) {
                switchSlide(slideIds[currentIndex - 1], navItems[currentIndex - 1]);
            }
        }
    }
}

/* =========================================
   FITUR BARU 2: LIGHTBOX ZOOM (SEMPURNA)
========================================= */
const lightbox = document.getElementById('lightboxWrapper');
const lightboxImg = document.getElementById('lightboxImage');
const closeBtn = document.getElementById('lightboxCloseBtn');
const nextBtn = document.getElementById('lightboxNextBtn');
const prevBtn = document.getElementById('lightboxPrevBtn');

const galleryImages = document.querySelectorAll('.lightbox');
let currentImageIndex = 0;

// Variabel state untuk Zoom & Pan (Geser)
let currentScale = 1;
let initialScale = 1; // Untuk kalkulasi zoom yang lebih presisi
let startDistance = 0;
let translateX = 0;
let translateY = 0;
let startX, startY;
let isDragging = false;

// KUNCI UTAMA: Cegah browser melakukan zoom bawaan pada elemen ini
lightboxImg.style.touchAction = 'none';

// Buka Lightbox
galleryImages.forEach((img, index) => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
        currentImageIndex = index;
        updateLightboxImage();
        lightbox.classList.add('show');
    });
});

// Tutup Lightbox
closeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    lightbox.classList.remove('show');
    resetZoom();
});

// Tombol Next & Prev
nextBtn.addEventListener('click', (e) => {
    e.preventDefault();
    currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
    updateLightboxImage();
});

prevBtn.addEventListener('click', (e) => {
    e.preventDefault();
    currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightboxImage();
});

function updateLightboxImage() {
    resetZoom();
    lightboxImg.src = galleryImages[currentImageIndex].src;
}

function resetZoom() {
    currentScale = 1;
    initialScale = 1;
    translateX = 0;
    translateY = 0;
    lightboxImg.style.transform = `translate(0px, 0px) scale(1)`;
}

// --- 1. LOGIKA UNTUK HP (Layar Sentuh 2 Jari) ---
lightboxImg.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
        isDragging = false;
        initialScale = currentScale; // Kunci ukuran sebelum mulai dicubit
        startDistance = Math.hypot(
            e.touches[0].pageX - e.touches[1].pageX,
            e.touches[0].pageY - e.touches[1].pageY
        );
    } else if (e.touches.length === 1 && currentScale > 1) {
        isDragging = true;
        startX = e.touches[0].pageX - translateX;
        startY = e.touches[0].pageY - translateY;
    }
}, { passive: false });

lightboxImg.addEventListener('touchmove', (e) => {
    e.preventDefault(); // Matikan geser halaman bawaan
    if (e.touches.length === 2 && startDistance > 0) {
        const currentDistance = Math.hypot(
            e.touches[0].pageX - e.touches[1].pageX,
            e.touches[0].pageY - e.touches[1].pageY
        );

        // Kalkulasi rasio pembesaran
        const scaleMultiplier = currentDistance / startDistance;
        currentScale = initialScale * scaleMultiplier;
        currentScale = Math.max(1, Math.min(currentScale, 4)); // Batasi max 4x lipat

        lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
    } else if (isDragging && e.touches.length === 1 && currentScale > 1) {
        translateX = e.touches[0].pageX - startX;
        translateY = e.touches[0].pageY - startY;
        lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
    }
}, { passive: false });

lightboxImg.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) {
        isDragging = false;
        initialScale = currentScale; // Simpan skala terakhir
    }
});
// --- 2. LOGIKA UNTUK LAPTOP (Mouse Scroll & Drag) ---
lightboxImg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomSpeed = 0.15;

    if (e.deltaY < 0) {
        currentScale += zoomSpeed; // Putar scroll atas = Zoom In
    } else {
        currentScale -= zoomSpeed; // Putar scroll bawah = Zoom Out
    }

    currentScale = Math.max(1, Math.min(currentScale, 4));

    // Kembalikan ke tengah jika ukuran kembali normal
    if (currentScale === 1) {
        translateX = 0;
        translateY = 0;
    }
    lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
}, { passive: false });

let isMouseDown = false;
let startMouseX, startMouseY;

lightboxImg.addEventListener('mousedown', (e) => {
    if (currentScale > 1) {
        isMouseDown = true;
        lightboxImg.style.cursor = 'grabbing';
        startMouseX = e.pageX - translateX;
        startMouseY = e.pageY - translateY;
    }
});

window.addEventListener('mouseup', () => {
    isMouseDown = false;
    lightboxImg.style.cursor = 'pointer';
});

window.addEventListener('mousemove', (e) => {
    if (isMouseDown && currentScale > 1) {
        e.preventDefault();
        translateX = e.pageX - startMouseX;
        translateY = e.pageY - startMouseY;
        lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
    }
});

// ===== LOADING HANDLER =====
window.addEventListener('load', () => {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
});

// ===== RSVP FORM HANDLER (Web3Forms) =====
document.addEventListener('DOMContentLoaded', () => {
    const rsvpForm = document.getElementById('rsvpForm');
    if (!rsvpForm) return;

    rsvpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submitBtn');
        const formMessage = document.getElementById('formMessage');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state with spinner
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...';
        submitBtn.disabled = true;
        formMessage.style.display = 'none';
        
        try {
            const formData = new FormData(rsvpForm);
            const data = Object.fromEntries(formData);
            
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    access_key: 'ee52eeb3-b22e-456e-a2c1-dc106a8cb87f',
                    subject: 'RSVP Natal RNHKBP Jeruju 2026 - ' + data.nama,
                    from_name: 'Undangan Natal',
                    ...data
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Show success message with checkmark
                submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Terkirim';
                formMessage.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #28a745; font-size: 1.5rem;"></i><br><strong style="color: #28a745;">Terima kasih!</strong><br>Konfirmasi Anda telah dikirim.';
                formMessage.style.color = '#28a745';
                formMessage.style.textAlign = 'center';
                formMessage.style.padding = '15px';
                formMessage.style.background = 'rgba(40, 167, 69, 0.1)';
                formMessage.style.borderRadius = '8px';
                formMessage.style.display = 'block';
                rsvpForm.reset();
                
                // Reset button after 3 seconds
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    formMessage.style.display = 'none';
                }, 3000);
            } else {
                throw new Error(result.message || 'Gagal mengirim');
            }
        } catch (error) {
            submitBtn.innerHTML = '<i class="fa-solid fa-xmark"></i> Gagal';
            formMessage.innerHTML = '<i class="fa-solid fa-circle-exclamation" style="color: #dc3545; font-size: 1.5rem;"></i><br><strong style="color: #dc3545;">Gagal mengirim</strong><br>Silakan coba lagi atau hubungi panitia.';
            formMessage.style.color = '#dc3545';
            formMessage.style.textAlign = 'center';
            formMessage.style.padding = '15px';
            formMessage.style.background = 'rgba(220, 53, 69, 0.1)';
            formMessage.style.borderRadius = '8px';
            formMessage.style.display = 'block';
            console.error('Form error:', error);
            
            // Reset button after 3 seconds
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                formMessage.style.display = 'none';
            }, 3000);
        }
    });
});