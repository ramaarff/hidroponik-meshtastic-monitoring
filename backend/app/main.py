import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import auth, nodes, log, summary
from app.services.dummy import dummy_data_loop

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start the dummy generator as a background task
    dummy_task = asyncio.create_task(dummy_data_loop())
    
    yield
    
    dummy_task.cancel()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Set up CORS
origins = [
    "http://localhost",
    "http://localhost:5173", # Vite default
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(nodes.router, prefix=f"{settings.API_V1_STR}/nodes", tags=["nodes"])
app.include_router(log.router, prefix=f"{settings.API_V1_STR}/log", tags=["log"])
app.include_router(summary.router, prefix=f"{settings.API_V1_STR}/summary", tags=["summary"])

@app.get(f"{settings.API_V1_STR}/health")
async def health_check():
    return {"status": "ok", "message": "Backend is running"}

@app.get("/")
async def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API"}
