from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "BioPharmaAI"
    app_version: str = "0.1.0"
    api_prefix: str = "/api/v1"
    debug: bool = False
    host: str = "127.0.0.1"
    port: int = 8000


settings = Settings()
