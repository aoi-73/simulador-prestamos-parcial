from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from routers import prestamos

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="Portal Mi Banco - Modulo Prestamos",
    version="1.0.0",
    description="API del simulador de prestamos con documentacion automatica"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(prestamos.router, prefix="/api/prestamos", tags=["Prestamos"])
app.mount("/assets", StaticFiles(directory=FRONTEND_DIR), name="assets")


@app.get("/", include_in_schema=False)
async def frontend_home():
    return FileResponse(FRONTEND_DIR / "index.html")
