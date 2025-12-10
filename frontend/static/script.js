// FIRST FEATURE
const uploadBtn = document.getElementById('uploadBtn');
const imageInput = document.getElementById('imageInput');
const resultImg = document.getElementById('resultImg');

const backendUrl = '/predict/';

uploadBtn.addEventListener('click', async () => {
    const file = imageInput.files[0];
    if(!file){
        alert('Please select an image first!'); 
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try{
        const response = await fetch(backendUrl, {
            method: 'POST',
            body: formData
        });

        if(!response.ok){
            throw new Error('Error from the server');
        }

        //get the png
        const blob = await response.blob(); 
        const url = URL.createObjectURL(blob);
        resultImg.src = url;
    }catch(error){
        console.error(error); 
        alert('Failed to get prediction from backend');
    }
});

//SECOND FEATURE
const startBtn = document.getElementById('startWebcamBtn');
const stopBtn = document.getElementById('stopWebcamBtn');
const video = document.getElementById('webcam');
const canvas = document.getElementById('webcamCanvas');
const ctx = canvas.getContext('2d');

let webcamStream = null;
let detectionInterval = null;

//start webcam
startBtn.addEventListener('click', async () => {
    try{
        webcamStream = await navigator.mediaDevices.getUserMedia({video: true}); 
        video.srcObject = webcamStream;

        startBtn.style.display = "none"; 
        stopBtn.style.display = "inline-block";

        //start sending frames to backend every 500ms
        detectionInterval = setInterval(sendFrameToBackend, 500)
    }catch(err){
        alert("Cannot access webcam!");
        console.error(err);
    }
});

//stop webcam
stopBtn.addEventListener('click', async () => {
    if(webcamStream){
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
    }

    clearInterval(detectionInterval);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    startBtn.style.display = "inline-block"; 
    stopBtn.style.display = "none";
});

//send frame to backend for prediction
async function sendFrameToBackend(){
    if(!video.srcObject) return; 

    //draw current viseo frame to canvas (to extract image)
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth; 
    tempCanvas.height = video.videoHeight;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(video, 0, 0);

    //convert to blob
    const blob = await new Promise(resolve => tempCanvas.toBlob(resolve, 'image/jpeg'));

    const formData = new FormData(); 
    formData.append('file', blob, 'frame.jpg');

    try{
        const response = await fetch('/predict-webcam/', {
            method: 'POST',
            body: formData
        });

        const detections = await response.json();
        drawDetections(detections);
    }catch(err){
        console.error('Webcam detection error:', err);
    }
}

//draw bounding boxes
function drawDetections(dets){
    //clear previous boxes
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    dets.forEach(det => {
        const [x, y, w, h] = det.bbox; // from backend (xywh)

        //convert (x_center, y_center, w, h) -> top-left corner
        const x0 = x - w / 2;
        const y0 = y - h / 2;

        ctx.strokeStyle = 'red';
        ctx.lineWidth = 2;
        ctx.strokeRect(x0, y0, w, h);

        ctx.fillStyle = 'red';
        ctx.font = '18px Arial';
        ctx.fillText(`${det.class} (${(det.confidence * 100).toFixed(1)}%)`, x0, y0 - 5);
    });
}