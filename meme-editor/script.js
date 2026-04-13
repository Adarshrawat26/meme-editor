// ====== DOM ======
const canvas = document.getElementById("memeCanvas");
const ctx = canvas.getContext("2d");

const imageInput = document.getElementById("imageInput");
const addTextBtn = document.getElementById("addTextBtn");
const downloadBtn = document.getElementById("downloadBtn");

const layersList = document.getElementById("layersList");
const fontSizeSlider = document.getElementById("fontSizeSlider");
const deleteTextBtn = document.getElementById("deleteTextBtn");

const alignLeftBtn = document.getElementById("alignLeftBtn");
const alignCenterBtn = document.getElementById("alignCenterBtn");
const alignRightBtn = document.getElementById("alignRightBtn");

const fontFamilySelect = document.getElementById("fontFamilySelect");
const fontColorInput = document.getElementById("fontColorInput");
const strokeColorInput = document.getElementById("strokeColorInput");
const strokeWidthSlider = document.getElementById("strokeWidthSlider");
const textOpacitySlider = document.getElementById("textOpacitySlider");

const posInsideBtn = document.getElementById("posInsideBtn");
const posTopBtn = document.getElementById("posTopBtn");
const posBottomBtn = document.getElementById("posBottomBtn");

const editor = document.getElementById("textEditor");
const editorInput = document.getElementById("textEditorInput");


// Popular Meme Fonts (Curated)
const FONT_LIBRARY = [
  { name: "Impact", google: false },
  { name: "Anton", google: true },
  { name: "Bebas Neue", google: true },
  { name: "Oswald", google: true },
  { name: "Arial Black", google: false },
  { name: "Comic Sans MS", google: false },
  { name: "Montserrat", google: true },
  { name: "Roboto Condensed", google: true }
];


// ====== STATE ======
let img = new Image();
let isImageLoaded = false;
let scale = 1;
let offsetX = 0;
let offsetY = 0;

const DEFAULT_SIZE = 50;

let texts = [];
let activeId = null;
let dragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let editing = false;


// ====== HELPERS ======
const getActive = () => texts.find(t => t.id === activeId) || null;
const generateId = () => Date.now().toString(36);


// ====== IMAGE LOAD ======
imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { img.src = reader.result; };
  reader.readAsDataURL(file);
});

img.onload = () => {
  isImageLoaded = true;
  drawCanvas();
};


// ====== DRAW ======
function drawCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!isImageLoaded) return;

  scale = Math.min(canvas.width / img.width, canvas.height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  offsetX = (canvas.width - w) / 2;
  offsetY = (canvas.height - h) / 2;

  ctx.drawImage(img, offsetX, offsetY, w, h);
  texts.forEach(drawText);
}


function drawText(t) {
  const size = t.size || DEFAULT_SIZE;
  const txt = t.text || "";

  ctx.save();
  ctx.globalAlpha = t.opacity ?? 1;

  ctx.font = `bold ${size}px ${t.fontFamily || "Impact"}`;
  ctx.textAlign = t.align || "center";
  ctx.textBaseline = "bottom";
  ctx.lineJoin = "round";

  const fillColor = t.fill || "#ffffff";
  const strokeColor = t.stroke || "#000000";
  const strokeWidth = t.strokeWidth || Math.floor(size / 7);

  let x = t.x;
  let y = t.y;
  if (t.positionMode === "top") {
    y = offsetY - 15;
  } else if (t.positionMode === "bottom") {
    y = offsetY + img.height * scale + size + 15;
  }

  const width = ctx.measureText(txt).width;
  const height = size;
  const pad = 6;

  if (t.id === activeId) {
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "rgba(131,55,255,0.9)";
    ctx.strokeRect(x - width / 2 - pad, y - height, width + pad * 2, height + pad);
    ctx.restore();
  }

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = strokeWidth;
  ctx.fillStyle = fillColor;

  ctx.strokeText(txt.toUpperCase(), x, y);
  ctx.fillText(txt.toUpperCase(), x, y);

  ctx.restore();
}


// ====== SIDEBAR UI ======
function renderLayers() {
  layersList.innerHTML = "";
  [...texts].reverse().forEach(t => {
    const li = document.createElement("li");
    li.className = "layer-item" + (t.id === activeId ? " active" : "");
    li.textContent = t.text;
    li.onclick = () => setActive(t.id);
    layersList.appendChild(li);
  });
}


function populateFonts() {
  FONT_LIBRARY.forEach(f => {
    const opt = document.createElement("option");
    opt.value = f.name;
    opt.innerText = f.name;
    opt.style.fontFamily = f.name;
    fontFamilySelect.appendChild(opt);
  });
}


function setActive(id) {
  activeId = id;
  const a = getActive();
  if (!a) return renderLayers(), drawCanvas();

  fontSizeSlider.value = a.size;
  fontFamilySelect.value = a.fontFamily;
  fontColorInput.value = a.fill;
  strokeColorInput.value = a.stroke;
  strokeWidthSlider.value = a.strokeWidth ?? Math.floor(a.size / 7);
  textOpacitySlider.value = a.opacity;

  updateAlignButtons();
  updatePositionButtons();
  renderLayers();
  drawCanvas();
}


// ====== TEXT FUNCTIONS ======
addTextBtn.onclick = () => {
  if (!isImageLoaded) return;

  const t = {
    id: generateId(),
    text: "New Text",
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: DEFAULT_SIZE,
    fontFamily: "Impact",
    fill: "#ffffff",
    stroke: "#000000",
    strokeWidth: DEFAULT_SIZE / 7,
    opacity: 1,
    align: "center",
    positionMode: "inside"
  };

  texts.push(t);
  setActive(t.id);
};


deleteTextBtn.onclick = () => {
  texts = texts.filter(t => t.id !== activeId);
  activeId = null;
  renderLayers();
  drawCanvas();
};


// ====== TEXT CONTROLS ======
fontSizeSlider.oninput = () => { const a = getActive(); if (!a) return; a.size = +fontSizeSlider.value; drawCanvas(); };

fontFamilySelect.onchange = () => {
  const a = getActive(); if (!a) return;
  a.fontFamily = fontFamilySelect.value;
  loadGoogleFont(a.fontFamily);
  drawCanvas();
};

fontColorInput.oninput = () => { const a = getActive(); if (!a) return; a.fill = fontColorInput.value; drawCanvas(); };

strokeColorInput.oninput = () => { const a = getActive(); if (!a) return; a.stroke = strokeColorInput.value; drawCanvas(); };

strokeWidthSlider.oninput = () => { const a = getActive(); if (!a) return; a.strokeWidth = +strokeWidthSlider.value; drawCanvas(); };

textOpacitySlider.oninput = () => { const a = getActive(); if (!a) return; a.opacity = +textOpacitySlider.value; drawCanvas(); };


// ====== TEXT ALIGN ======
function setAlign(m) {
  const a = getActive(); if (!a) return;
  a.align = m;
  if (m === "left") a.x = canvas.width * 0.2;
  if (m === "center") a.x = canvas.width / 2;
  if (m === "right") a.x = canvas.width * 0.8;
  updateAlignButtons();
  drawCanvas();
}

alignLeftBtn.onclick = () => setAlign("left");
alignCenterBtn.onclick = () => setAlign("center");
alignRightBtn.onclick = () => setAlign("right");

function updateAlignButtons() {
  [alignLeftBtn, alignCenterBtn, alignRightBtn].forEach(b => b.classList.remove("active"));
  const a = getActive();
  if (!a) return;
  if (a.align === "left") alignLeftBtn.classList.add("active");
  if (a.align === "center") alignCenterBtn.classList.add("active");
  if (a.align === "right") alignRightBtn.classList.add("active");
}


// ====== POSITION ======
posInsideBtn.onclick = () => updatePos("inside");
posTopBtn.onclick = () => updatePos("top");
posBottomBtn.onclick = () => updatePos("bottom");

function updatePos(m) {
  const a = getActive(); if (!a) return;
  a.positionMode = m;
  updatePositionButtons();
  drawCanvas();
}

function updatePositionButtons() {
  [posInsideBtn, posTopBtn, posBottomBtn].forEach(b => b.classList.remove("active"));
  const a = getActive();
  if (!a) return;
  if (a.positionMode === "inside") posInsideBtn.classList.add("active");
  if (a.positionMode === "top") posTopBtn.classList.add("active");
  if (a.positionMode === "bottom") posBottomBtn.classList.add("active");
}


// ====== DRAG & SELECT ======
function getPointer(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function hitTest(p, t) {
  const size = t.size;
  ctx.font = `bold ${size}px ${t.fontFamily}`;
  let x = t.x, y = t.y;
  if (t.positionMode === "top") y = offsetY - 15;
  if (t.positionMode === "bottom") y = offsetY + img.height * scale + size + 15;
  const w = ctx.measureText(t.text).width;
  return (p.x > x - w / 2 && p.x < x + w / 2 && p.y > y - size && p.y < y);
}

canvas.onmousedown = (e) => {
  const p = getPointer(e);
  for (let t of [...texts].reverse()) {
    if (hitTest(p, t)) {
      setActive(t.id);
      dragging = true;
      dragOffsetX = p.x - t.x;
      dragOffsetY = p.y - t.y;
      return;
    }
  }
  activeId = null;
  drawCanvas();
};

canvas.onmousemove = (e) => {
  const p = getPointer(e);
  canvas.style.cursor = texts.some(t => hitTest(p, t)) ? "grab" : "default";
  if (!dragging || !getActive()) return;
  const a = getActive();
  if (a.positionMode === "inside") a.x = p.x - dragOffsetX, a.y = p.y - dragOffsetY;
  else a.x = p.x - dragOffsetX;
  drawCanvas();
};

canvas.onmouseup = () => dragging = false;
canvas.onmouseleave = () => dragging = false;


// ====== INLINE EDIT ======
canvas.ondblclick = (e) => {
  const p = getPointer(e);
  for (let t of [...texts].reverse()) {
    if (hitTest(p, t)) return startEdit(t);
  }
};

function startEdit(t) {
  activeId = t.id;
  editing = true;
  editorInput.value = t.text;
  editor.classList.remove("hidden");
  editorInput.focus();
  positionEditor(t);
}

editorInput.oninput = () => {
  const a = getActive(); if (!a) return;
  a.text = editorInput.value;
  renderLayers();
  drawCanvas();
  positionEditor(a);
};

function stopEdit() {
  editing = false;
  editor.classList.add("hidden");
  drawCanvas();
}

editorInput.onblur = stopEdit;

function positionEditor(t) {
  const rect = canvas.getBoundingClientRect();
  editor.style.left = (rect.left + t.x) + "px";
  editor.style.top = (rect.top + t.y - t.size) + "px";
}


// ====== GOOGLE FONT LOADING ======
function loadGoogleFont(fontName) {
  const f = FONT_LIBRARY.find(x => x.name === fontName);
  if (!f?.google) return;
  const g = fontName.replace(/ /g, "+");
  const ln = document.createElement("link");
  ln.rel = "stylesheet";
  ln.href = `https://fonts.googleapis.com/css2?family=${g}:wght@700&display=swap`;
  document.head.appendChild(ln);
}


// ====== EXPORT ======
downloadBtn.onclick = () => {
  if (!isImageLoaded) return;
  stopEdit();
  const link = document.createElement("a");
  link.download = "meme.png";
  link.href = canvas.toDataURL();
  link.click();
};


// Init UI
populateFonts();
renderLayers();
