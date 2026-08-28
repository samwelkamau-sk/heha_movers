#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

echo "🔨 Building SmartMove for production..."

echo ""
echo "📦 Installing backend dependencies..."
cd "$BACKEND_DIR"
pip install -r <(pipenv lock -r) 2>/dev/null || pip install gunicorn flask-limiter

echo ""
echo "📦 Installing frontend dependencies..."
cd "$FRONTEND_DIR"
npm ci --production=false

echo ""
echo "🏗️  Building frontend..."
npm run build

echo ""
echo "🔄 Running database migrations..."
cd "$BACKEND_DIR"
flask db upgrade

echo ""
echo "✅ Build complete!"
echo ""
echo "To run in production:"
echo "  cd $BACKEND_DIR && gunicorn -w 4 -b 0.0.0.0:5000 wsgi:app"
