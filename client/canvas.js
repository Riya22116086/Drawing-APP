export function setupCanvas() {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  const colorInput = document.getElementById('color');
  const widthInput = document.getElementById('width');
  const brushBtn = document.getElementById('brush');
  const eraserBtn = document.getElementById('eraser');
  const undoBtn = document.getElementById('undo');
  const redoBtn = document.getElementById('redo');
  const clearBtn = document.getElementById('clear');

  // resize canvas to fit container
  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // state
  let drawing = false;
  let tool = 'brush';
  let color = colorInput ? colorInput.value : '#000000';
  let lineWidth = widthInput ? parseInt(widthInput.value) : 5;
  let paths = [];
  let undonePaths = [];

  // handle input events
  if (colorInput) colorInput.addEventListener('change', e => color = e.target.value);
  if (widthInput) widthInput.addEventListener('input', e => lineWidth = parseInt(e.target.value));
  if (brushBtn) brushBtn.addEventListener('click', () => tool = 'brush');
  if (eraserBtn) eraserBtn.addEventListener('click', () => tool = 'eraser');
  if (clearBtn) clearBtn.addEventListener('click', clearCanvas);
  if (undoBtn) undoBtn.addEventListener('click', undo);
  if (redoBtn) redoBtn.addEventListener('click', redo);

  function startDraw(e) {
    drawing = true;
    const pos = getPos(e);
    paths.push({ tool, color, lineWidth, points: [pos] });
  }

  function draw(e) {
    if (!drawing) return;
    const pos = getPos(e);
    const current = paths[paths.length - 1];
    current.points.push(pos);
    redraw();
  }

  function endDraw() {
    drawing = false;
    undonePaths = []; // clear redo history
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left),
      y: (e.clientY - rect.top)
    };
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const path of paths) {
      ctx.strokeStyle = path.tool === 'eraser' ? '#FFFFFF' : path.color;
      ctx.lineWidth = path.lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < path.points.length - 1; i++) {
        const p1 = path.points[i];
        const p2 = path.points[i + 1];
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();
    }
  }

  function undo() {
    if (paths.length > 0) {
      undonePaths.push(paths.pop());
      redraw();
    }
  }

  function redo() {
    if (undonePaths.length > 0) {
      paths.push(undonePaths.pop());
      redraw();
    }
  }

  function clearCanvas() {
    paths = [];
    undonePaths = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // attach event listeners
  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', endDraw);
  canvas.addEventListener('mouseleave', endDraw);
}
