from fastapi import FastAPI, UploadFile, File #FastAPI - backend server #UploadFile - tells FastAPI we expect a file from the user #File - used to mark the parameter as a file upload
from fastapi.middleware.cors import CORSMiddleware #Middleware - code that sits in between requests
from ultralytics import YOLO 
from PIL import Image #load images in Python
import numpy as np
import io #io.BytesIO - allows sending images back to frontend in memory
from fastapi.responses import StreamingResponse, FileResponse #-used for sending images back to user
import os
from fastapi.staticfiles import StaticFiles #serve static files like JS and CSS

app = FastAPI()

#======== CORS ========
#CORS - Cross Origin Resource sharing
#browsers block requests from one domain (frontend) to another domain (backend) for security reasons
#to enable frontend talk to the backend, CORS must be enabled: 
app.add_middleware(
    CORSMiddleware, 
    allow_origins=["*"], 
    allow_credentials=True, 
    allow_methods=["*"], 
    allow_headers=["*"],
)

#========Load YOLO Model======
model = YOLO("backend/model/best.pt")

#=======Serve frontend static files (JS and CSS)========
app.mount("/static", StaticFiles(directory="frontend"), name="static")

#=======Serve index.html at root=======
@app.get("/")
def serve_index():
    return FileResponse(os.path.join("frontend", "index.html"))

#=======First Feature -> Image upload (returns annotated PNG)========
@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    image = Image.open(file.file) #get the image

    results = model(image) #send it to the model
    result = results[0] #model gives results

    annotated = result.plot() #plot the result
    annotated_img = Image.fromarray(annotated) #get the labeled image

    buf = io.BytesIO() #buf will sen the image back to frontend as pdf (the labeled image)
    annotated_img.save(buf, format="PNG")#as png
    buf.seek(0)

    return StreamingResponse(buf, media_type="image/png")

#========Second Feature -> Webcam========
#returns json bounding boxes
@app.post("/predict-webcam/")
async def predict_webcam(file: UploadFile = File(...)):
    image = Image.open(file.file)
    results = model(image)
    result = results[0]

    detections = []

    for box in result.boxes:
        cls_id = int(box.cls.numpy()[0])
        conf = float(box.conf.numpy()[0])
        xywh = box.xywh.numpy()[0].tolist() #[x_center, y_center, width, height]

        detections.append({
            "class": model.names[cls_id],
            "confidence": conf, 
            "bbox": xywh 
        })
    return detections

#========Root============
@app.get("/")
def root(): 
    return {"message" : "YOLO backend running"}