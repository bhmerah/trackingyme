// Sederhana: slider untuk menggeser potongan gambar ke target
const bgCanvas = document.getElementById('bgCanvas');
const pieceCanvas = document.getElementById('pieceCanvas');
const slider = document.getElementById('slider');
const reloadBtn = document.getElementById('reload');
const message = document.getElementById('message');
const continueBtn = document.getElementById('continueBtn');

let ctxBg, ctxPiece;
let img = new Image();
let pieceSize = 70; // lebar potongan
let pieceY = 80; // posisi vertikal potongan
let targetX = 0;
let maxOffset = 0;
let success = false;

function resizeCanvases(w, h){
  bgCanvas.width = w;
  bgCanvas.height = h;
  pieceCanvas.width = w;
  pieceCanvas.height = h;
}

function loadNew(){
  success = false;
  continueBtn.classList.remove('enabled');
  continueBtn.setAttribute('aria-disabled','true');
  message.textContent = '';

  // pilih gambar; bisa diganti dengan URL lain
  img.crossOrigin = 'anonymous';
  img.src = 'https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?auto=format&fit=crop&w=800&q=80';
  img.onload = () => {
    const w = Math.min(760, img.width);
    const h = Math.round(w * (img.height / img.width));
    resizeCanvases(w, Math.min(240, h));
    drawCaptcha();
  };
}

function drawCaptcha(){
  ctxBg.clearRect(0,0,bgCanvas.width,bgCanvas.height);
  ctxBg.drawImage(img, 0, 0, bgCanvas.width, bgCanvas.height);

  // tentukan target acak (berjarak dari tepi)
  targetX = Math.floor(Math.random()*(bgCanvas.width - pieceSize - 80)) + 40;
  pieceY = Math.floor((bgCanvas.height - pieceSize)/2);

  // gambar overlay gelap
  ctxBg.fillStyle = 'rgba(0,0,0,0.4)';
  ctxBg.fillRect(0,0,bgCanvas.width,bgCanvas.height);

  // buat "lubang" berbentuk persegi dengan sedikit rounded
  ctxBg.save();
  roundedRectPath(ctxBg, targetX, pieceY, pieceSize, pieceSize, 8);
  ctxBg.clip();
  ctxBg.clearRect(targetX-2, pieceY-2, pieceSize+4, pieceSize+4);
  // tampilkan potongan gambar asli di lubang
  ctxBg.drawImage(img, 0, 0, bgCanvas.width, bgCanvas.height);
  ctxBg.restore();

  // buat gambar potongan di layer terpisah
  ctxPiece.clearRect(0,0,pieceCanvas.width,pieceCanvas.height);
  // potong area dari gambar asli
  ctxPiece.save();
  roundedRectPath(ctxPiece, 0, 0, pieceSize, pieceSize, 8);
  ctxPiece.clip();
  // gambar dari source; gunakan targetX sebagai sumber
  ctxPiece.drawImage(img, 0, 0, bgCanvas.width, bgCanvas.height, -targetX, -pieceY, bgCanvas.width, bgCanvas.height);
  ctxPiece.restore();

  // beri tepian pada potongan
  ctxPiece.strokeStyle = 'rgba(0,0,0,0.2)';
  ctxPiece.lineWidth = 2;
  roundedRectPath(ctxPiece, 0, 0, pieceSize, pieceSize, 8);
  ctxPiece.stroke();

  // atur slider
  maxOffset = bgCanvas.width - pieceSize;
  slider.min = 0;
  slider.max = maxOffset;
  slider.value = 0;
  updatePiecePosition(0);
}

function roundedRectPath(c, x, y, w, h, r){
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function updatePiecePosition(val){
  // posisi visual potongan pada canvas piece
  ctxPiece.canvas.style.left = val + 'px';
}

slider.addEventListener('input', (e)=>{
  const v = Number(e.target.value);
  updatePiecePosition(v);
});

slider.addEventListener('change', ()=>{
  checkResult();
});

reloadBtn.addEventListener('click', ()=>{ loadNew(); });

function checkResult(){
  const pos = Number(slider.value);
  const diff = Math.abs(pos - targetX);
  if(diff < 6){
    success = true;
    message.style.color = '#16a34a';
    message.textContent = 'Berhasil! Anda dapat melanjutkan.';
    continueBtn.classList.add('enabled');
    continueBtn.setAttribute('aria-disabled','false');
  } else {
    success = false;
    message.style.color = '#dc2626';
    message.textContent = 'Gagal, coba lagi.';
  }
}

// setup saat mulai
function init(){
  ctxBg = bgCanvas.getContext('2d');
  ctxPiece = pieceCanvas.getContext('2d');
  // posisikan canvas piece di atas
  pieceCanvas.style.position = 'absolute';
  pieceCanvas.style.left = '0px';
  pieceCanvas.style.top = '0px';

  // buat ukuran awal
  bgCanvas.width = 760;
  bgCanvas.height = 240;
  pieceCanvas.width = 760;
  pieceCanvas.height = 240;

  loadNew();

  // keyboard: tekan Enter pada slider untuk cek
  slider.addEventListener('keyup', (e)=>{ if(e.key === 'Enter') checkResult(); });
}

init();
