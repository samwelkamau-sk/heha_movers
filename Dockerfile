FROM python:3.13-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/Pipfile backend/Pipfile.lock ./
RUN pip install pipenv && pipenv install --system --deploy

# Install frontend dependencies and build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --production=false && npm run build

# Copy application code
COPY backend/ ./backend/
COPY frontend/dist/ ./backend/static/

# Create logs directory
RUN mkdir -p /app/logs

# Expose port
EXPOSE 5000

# Run with gunicorn
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "backend.wsgi:app"]
