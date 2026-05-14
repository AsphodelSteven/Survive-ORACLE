from abc import ABC, abstractmethod


class EmbedderBase(ABC):
    @abstractmethod
    def embed(self, texts: list[str]) -> list[list[float]]:
        pass

    def embed_one(self, text: str) -> list[float]:
        return self.embed([text])[0]
