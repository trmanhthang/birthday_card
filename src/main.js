// 1. Khai báo các phần tử cần thiết
const envelopeWrapper = document.getElementById('envelopeWrapper');
const envelope = document.getElementById('envelope');
const bookContainer = document.getElementById('bookContainer');
const bgMusic = document.getElementById('bgMusic');
const pages = document.querySelectorAll('.page');
const totalPages = pages.length;

// 2. Thiết lập tầng xếp chồng (z-index) cho các trang sách 3D
function setupZIndex() {
  for (let i = 0; i < totalPages; i++) {
    pages[i].style.zIndex = totalPages - i;
  }
}
setupZIndex();

// ================= XỬ LÝ SỰ KIỆN MỞ BAO THƯ =================
envelopeWrapper.addEventListener('click', () => {
  // Mở nắp thư và ẩn con dấu sáp (CSS sẽ xử lý hiệu ứng mượt mà)
  envelope.classList.add('open');

  // Phát nhạc nền
  if (bgMusic) {
    bgMusic.volume = 0.4;
    bgMusic.play().catch(err => console.log("Chờ người dùng tương tác sâu hơn để phát nhạc"));
  }

  // Sau 0.8 giây khi nắp thư mở xong, biến mất bao thư và ĐẨY SÁCH LÊN
  setTimeout(() => {
    envelopeWrapper.classList.add('fade-out'); // Bao thư biến mất
    bookContainer.classList.remove('hidden');  // Hủy thuộc tính ẩn

    // Kích hoạt hiệu ứng trượt vút lên từ dưới màn hình
    setTimeout(() => {
      bookContainer.classList.add('slide-up');
      isFireworksActive = true; // Bắt đầu bắn pháo hoa liên tục ở nền
    }, 50);
  }, 800);
});

// ================= XỬ LÝ LẬT TRANG SÁCH 3D =================
pages.forEach((page, index) => {
  page.pageNum = index + 1;
  page.addEventListener('click', function(e) {
    // Nếu chưa mở bao thư (sách chưa trượt lên) thì không cho lật
    if(!bookContainer.classList.contains('slide-up')) return;

    if (this.pageNum % 2 === 0) {
      // Click trang bên trái -> Gập lại sang phải
      this.classList.remove('flipped');
      this.previousElementSibling.classList.remove('flipped');
      setTimeout(() => {
        this.style.zIndex = totalPages - index;
        this.previousElementSibling.style.zIndex = totalPages - index + 1;
      }, 300);
    } else {
      // Click trang bên phải -> Lật sang trái
      this.classList.add('flipped');
      this.nextElementSibling.classList.add('flipped');
      this.style.zIndex = totalPages + index;
      this.nextElementSibling.style.zIndex = totalPages + index + 1;
    }
  });
});

// ================= ENGINE PHÁO HOA CANVAS (60FPS) =================
const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');
let rockets = [];
let particles = [];
let isFireworksActive = false; // Mặc định tắt, mở thư mới bật
const colors = ['#d4af37', '#ff3366', '#ff9933', '#ffffff', '#ff33ff'];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Rocket {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height;
    this.targetY = Math.random() * (canvas.height * 0.5) + 60;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.speed = Math.random() * 4 + 6;
  }
  update() { this.y -= this.speed; }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

class Particle {
  constructor(x, y, color) {
    this.x = x; this.y = y; this.color = color;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.gravity = 0.08;
    this.alpha = 1;
    this.decay = Math.random() * 0.015 + 0.01;
  }
  update() {
    this.vx *= 0.98; this.vy *= 0.98; this.vy += this.gravity;
    this.x += this.vx; this.y += this.vy; this.alpha -= this.decay;
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 6;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.restore();
  }
}

function createExplosion(x, y, color) {
  for (let i = 0; i < 50; i++) {
    particles.push(new Particle(x, y, color));
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  rockets.forEach((rocket, index) => {
    rocket.update();
    rocket.draw();
    if (rocket.y <= rocket.targetY) {
      createExplosion(rocket.x, rocket.y, rocket.color);
      rockets.splice(index, 1);
    }
  });

  particles.forEach((particle, index) => {
    particle.update();
    if (particle.alpha <= 0) {
      particles.splice(index, 1);
    } else {
      particle.draw();
    }
  });

  requestAnimationFrame(animate);
}
animate();

// Pháo hoa tự động bắn liên tục sau khi mở thiệp
setInterval(() => {
  if (!isFireworksActive) return;
  const burstCount = Math.floor(Math.random() * 2) + 1;
  for (let i = 0; i < burstCount; i++) {
    rockets.push(new Rocket());
  }
}, 300);