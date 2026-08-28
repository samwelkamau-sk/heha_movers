# Stage 1: Build frontend
FROM node:20-slim AS frontend-builder

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --production=false
COPY frontend/ ./
RUN npm run build

# Stage 2: Python backend with frontend static files
FROM python:3.13-slim AS base

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
RUN pip install --no-cache-dir \
    flask \
    flask-sqlalchemy \
    flask-migrate \
    flask-cors \
    python-dotenv \
    psycopg2-binary \
    flask-bcrypt \
    flask-jwt-extended \
    gunicorn \
    flask-limiter \
    requests

# Copy backend application code
COPY backend/ ./backend/

# Make entrypoint executable
RUN chmod +x ./backend/entrypoint.sh

# Copy built frontend from frontend-builder stage
COPY --from=frontend-builder /app/frontend/dist/ ./frontend/dist/

# Set Python path so 'from app import create_app' resolves correctly
ENV PYTHONPATH=/app/backend

# Create logs directory
RUN mkdir -p /app/logs

# Create non-root user
RUN useradd --create-home appuser && chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/health')" || exit 1

# Run with migrations and gunicorn
CMD ["./backend/entrypoint.sh"]
