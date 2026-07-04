FROM python:3.11-slim AS backend-base
WORKDIR /app/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

FROM node:20-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install --legacy-peer-deps
COPY frontend/ .
RUN npm run build

FROM backend-base AS final
WORKDIR /app
COPY backend/ ./backend/
COPY --from=frontend-build /app/frontend/build ./frontend/build

# Serve frontend static files via FastAPI
RUN pip install --no-cache-dir aiofiles

EXPOSE 8001

CMD ["uvicorn", "backend.server:app", "--host", "0.0.0.0", "--port", "8001"]
