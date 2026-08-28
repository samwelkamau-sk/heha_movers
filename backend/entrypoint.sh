#!/bin/bash
set -e

echo "Running database migrations..."
python -c "from app import create_app; from app.extensions import db; app = create_app(); 
with app.app_context():
    from flask_migrate import upgrade
    upgrade()"

echo "Starting gunicorn..."
exec gunicorn -w 4 -b 0.0.0.0:5000 backend.wsgi:app
