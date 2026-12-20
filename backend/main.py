"""
Simple Image Analyzer - FastAPI backend

Run from the backend folder with:
    uvicorn main:app --reload

Automatic API docs: http://127.0.0.1:8000/docs
"""

import base64

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Simple Image Analyzer")

# CORS lets the React app (running on port 5173) call this API (running on port 8000).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Welcome to the Simple Image Analyzer API"}


@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    # 1. Check that the uploaded file is an image
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="The uploaded file must be an image.")

    # 2. Read the raw bytes and decode them into an OpenCV image
    contents = await file.read()
    image_array = np.frombuffer(contents, dtype=np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(status_code=400, detail="Could not decode the image.")

    # 3. Get the dimensions (height, width, number of color channels)
    height, width, channels = image.shape

    # 4. Process the image: grayscale, then Gaussian blur
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    # 5. Encode the processed image as PNG and convert it to base64 text
    #    so it can be sent back to React inside JSON.
    success, png_bytes = cv2.imencode(".png", blurred)
    if not success:
        raise HTTPException(status_code=500, detail="Could not encode the processed image.")
    processed_base64 = base64.b64encode(png_bytes.tobytes()).decode("utf-8")

    # 6. Return everything as JSON
    return {
        "filename": file.filename,
        "width": int(width),
        "height": int(height),
        "channels": int(channels),
        "processed_image": f"data:image/png;base64,{processed_base64}",
    }
