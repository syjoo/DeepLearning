"""원본 Listing 21.1 을 글자 그대로 옮긴 파일 (비교용). 실제 서비스는 api.py 를 쓴다.
Step 3 ① 에서 이 코드가 어떻게 동작하는지 확인한다.
"""
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image
import torch
import torchvision.transforms as transforms
from io import BytesIO

# Device configuration
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Class labels for Fashion MNIST
LABELS = {
    0: "T-shirt/top", 1: "Trouser", 2: "Pullover",
    3: "Dress", 4: "Coat", 5: "Sandal", 6: "Shirt",
    7: "Sneaker", 8: "Bag", 9: "Ankle boot"
}

# Load model once on startup
model = torch.jit.load("cnn_scripted.pt", map_location=device)
model.eval()

# Define image preprocessing
transform = transforms.Compose([
    transforms.Grayscale(),
    transforms.Resize((28, 28)),
    transforms.ToTensor()
])

app = FastAPI()


@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    try:
        image = Image.open(BytesIO(await file.read())).convert("RGB")
        x = transform(image).unsqueeze(0).to(device)
        with torch.no_grad():
            output = model(x)
            probs = torch.softmax(output, dim=1)
            pred_idx = probs.argmax(dim=1).item()
            confidence = probs.max(dim=1).item()
            label = LABELS[pred_idx]
        return JSONResponse(content={
            "prediction_index": pred_idx,
            "label": label,
            "confidence": round(confidence, 4)
        })
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
