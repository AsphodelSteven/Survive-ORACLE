from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    ollama_host: str = "http://localhost:11434"
    ollama_model: str = "llama3"
    embedding_model: str = "all-MiniLM-L6-v2"
    data_dir: Path = Path("./data")
    chroma_dir: Path = Path("./data/chroma")
    default_power_mode: str = "GPU"
    top_k_results: int = 5
    chunk_size: int = 512
    chunk_overlap: int = 64
    allowed_origins: str = "http://localhost:5173"

    @property
    def zim_dir(self) -> Path:
        return self.data_dir / "zim"

    @property
    def pdf_dir(self) -> Path:
        return self.data_dir / "pdf"

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    class Config:
        env_file = ".env"


settings = Settings()
