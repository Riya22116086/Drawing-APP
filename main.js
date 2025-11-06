import { setupCanvas } from './canvas.js';
window.addEventListener('DOMContentLoaded', setupCanvas);
function setActiveTool(tool) {
  document.querySelectorAll('#toolbar button').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tool).classList.add('active');
}

brushBtn.addEventListener('click', () => {
  this.pen.tool = 'brush';
  setActiveTool('brush');
});
eraserBtn.addEventListener('click', () => {
  this.pen.tool = 'eraser';
  setActiveTool('eraser');
});
