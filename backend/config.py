from pathlib import Path

from pydantic_settings import (
    BaseSettings,
    SettingsConfigDict,
)


class Settings(BaseSettings):
    DATABASE_URL: str

    ALLOWED_ORIGINS: str = (
        "http://localhost:3000,"
        "http://localhost:3001"
    )

    UPLOAD_DIR: str = "uploads"

    GEMINI_API_KEY: str | None = None

    CLOUDINARY_CLOUD_NAME: str
    CLOUDINARY_API_KEY: str
    CLOUDINARY_API_SECRET: str

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parent
        / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def origins_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.ALLOWED_ORIGINS.split(
                ","
            )
            if origin.strip()
        ]


settings = Settings()