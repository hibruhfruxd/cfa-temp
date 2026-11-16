from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    secret_key: str = "dev-only-secret-change-me"
    database_url: str = "sqlite:///./calforads.db"
    calforads_origin: str = "https://calforads.com"
    access_token_expire_minutes: int = 60 * 24 * 7
    embed_config_ttl_seconds: int = 60


@lru_cache
def get_settings() -> Settings:
    return Settings()
