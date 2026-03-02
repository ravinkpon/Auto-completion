FROM ghcr.io/astral-sh/uv:python3.12-trixie-slim

WORKDIR /app

ENV PYTHONPATH=/app

# copy dependency metadata first (for caching)
COPY pyproject.toml uv.lock ./

# install deps
RUN uv sync --frozen --no-cache

# copy code
COPY backend/ backend/
COPY db/ db/
COPY scripts/ scripts/

EXPOSE 8000

CMD ["uv", "run", "scripts/entrypoint.py"]


