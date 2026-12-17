from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "BoliBridge AI"
    app_env: str = "development"
    app_version: str = "0.1.0"

    # Database (Phase 02)
    database_url: str = (
        "postgresql+psycopg2://user:password@localhost:5432/bolibridge"
    )

    # Security (Phase 02)
    secret_key: str = "change-me-generate-a-strong-random-key"
    access_token_expire_minutes: int = 60

    # API gateway (Phase 03)
    api_key_prefix_live: str = "sk_live_"
    api_key_prefix_test: str = "sk_test_"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
