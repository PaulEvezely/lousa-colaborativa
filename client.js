
const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');
const penBtn = document.getElementById('penBtn');
const eraserBtn = document.getElementById('eraserBtn');

const palette = document.getElementById('palette');

const swatches = document.querySelectorAll('.color-swatch');

let currentColor = '#000000';
ctx.strokeStyle = currentColor;

swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {

        swatches.forEach(s => s.classList.remove('active'));

        swatch.classList.add('active');

        currentColor = swatch.dataset.color;

        ctx.strokeStyle = currentColor;

        currentTool = 'pen';
        penBtn.classList.add('active');
        eraserBtn.classList.remove('active');
    });
});


if (swatches.length) {
    swatches[0].classList.add('active');
    currentColor = swatches[0].dataset.color;
    ctx.strokeStyle = currentColor;
}


canvas.width = window.innerWidth * 0.8;
canvas.height = window.innerHeight * 0.9;

let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentTool = 'pen';

ctx.lineWidth = 5;
ctx.lineCap = 'round';
ctx.strokeStyle = '#000';

let socket;
// const serverUrl = 'https://test-3-fudg.onrender.com'
const serverUrl = 'ws://localhost:8765'

function connect() {
    console.log('Connecting to WebSocket server...');
    socket = new WebSocket(serverUrl);

    socket.onopen = (event) => {
        console.log('Connected to WebSocket server');
    };

    socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === 'history') {

            message.data.forEach(function (segment) {
                drawSegment(segment);
            });
        } else {
            drawSegment(message);
        }
    };

    socket.onclose = (event) => {
        console.log('WebSocket connection closed. Reconnecting in 3 seconds...', event.reason);
        setTimeout(connect, 3000);
    };

    socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        socket.close();
    };
}

connect();
function drawSegment(segment) {
    const originalStyle = ctx.strokeStyle;
    const originalWidth = ctx.lineWidth;
    const originalOperation = ctx.globalCompositeOperation;

    if (segment.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 20;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = segment.color || '#000';
        ctx.lineWidth = 5;
    }

    ctx.beginPath();
    ctx.moveTo(segment.prevX, segment.prevY);
    ctx.lineTo(segment.currX, segment.currY);
    ctx.stroke();

    ctx.strokeStyle = originalStyle;
    ctx.globalCompositeOperation = originalOperation;
    ctx.lineWidth = 5;
}

function draw(e) {
    if (!isDrawing) return;

    if (currentTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 20;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = 5;
    }

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();

    const data = {
        prevX: lastX,
        prevY: lastY,
        currX: e.offsetX,
        currY: e.offsetY,
        tool: currentTool,
        color: currentColor
    };
    socket.send(JSON.stringify(data));

    lastX = e.offsetX;
    lastY = e.offsetY;
}

canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    lastX = e.offsetX;
    lastY = e.offsetY;
});

canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', () => isDrawing = false);
canvas.addEventListener('mouseout', () => isDrawing = false);

penBtn.addEventListener('click', () => {
    currentTool = 'pen';
    penBtn.classList.add('active');
    eraserBtn.classList.remove('active');
    canvas.classList.remove('eraser-mode');
    canvas.style.cursor = 'crosshair';
});

eraserBtn.addEventListener('click', () => {
    currentTool = 'eraser';
    eraserBtn.classList.add('active');
    penBtn.classList.remove('active');
    canvas.classList.add('eraser-mode');
});

const colorPickerBtn = document.getElementById('colorPickerBtn');
const colorPickerContainer = document.getElementById('color-picker-container');


const colorPicker = new iro.ColorPicker(colorPickerContainer, {
    width: 200,
    color: "#000"
});


colorPickerBtn.addEventListener('click', () => {
    const isVisible = colorPickerContainer.style.display === 'block';
    colorPickerContainer.style.display = isVisible ? 'none' : 'block';
});


colorPicker.on('color:change', function (color) {
    currentColor = color.hexString;
    ctx.strokeStyle = currentColor;


    currentTool = 'pen';
    penBtn.classList.add('active');
    eraserBtn.classList.remove('active');


    swatches.forEach(s => s.classList.remove('active'));
});