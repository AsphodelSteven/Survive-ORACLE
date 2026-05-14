from typing import Optional
from app.embeddings.base import EmbedderBase


class SentenceTransformerEmbedder(EmbedderBase):
    def __init__(self, model_name: str, device: str, batch_size: int = 64):
        from sentence_transformers import SentenceTransformer
        self._model = SentenceTransformer(model_name, device=device)
        self._batch_size = batch_size

    def embed(self, texts: list[str]) -> list[list[float]]:
        vecs = self._model.encode(
            texts,
            batch_size=self._batch_size,
            show_progress_bar=False,
            convert_to_numpy=True,
            normalize_embeddings=True,
        )
        return vecs.tolist()


_embedder: Optional[SentenceTransformerEmbedder] = None


def get_embedder() -> SentenceTransformerEmbedder:
    global _embedder
    if _embedder is None:
        from app.config import settings
        from app.power.manager import get_power_manager, PowerMode
        pm = get_power_manager()
        device = "cuda" if pm.mode == PowerMode.GPU else "cpu"
        batch_size = 128 if pm.mode == PowerMode.GPU else 16
        _embedder = SentenceTransformerEmbedder(settings.embedding_model, device, batch_size)
    return _embedder


def reload_embedder():
    global _embedder
    _embedder = None
    return get_embedder()
