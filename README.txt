EDO Platform v2 (Automático + Civil + Sistemas)

Mejoras incluidas en esta versión
- Parser matemático más robusto (acepta 0.6y, 4y, y', y'', potencias y notación más natural).
- Validación del paso h y ajuste del último paso para terminar exactamente en x1/t1.
- Endpoints con respuestas JSON consistentes y sin modo debug en producción.
- Rate limit básico para el endpoint de IA.
- Frontend preparado para consumir /api, con proxy de Vite y despliegue con Docker.
- Dockerfiles, docker-compose, nginx reverse proxy y archivos .env.example.

Requisitos locales
- Python 3.12+
- Node.js 20+

1) Backend (local)
cd backend
python -m venv .venv
source .venv/bin/activate   # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python app.py

2) Frontend (local)
cd ../frontend
npm install
npm run dev

3) Docker
- Copia backend/.env.example a backend/.env
- Llena OPENAI_API_KEY solo si quieres IA
- Ejecuta: docker compose up --build

Servicios
- Frontend: http://localhost:8080
- Backend: http://localhost:5000/api/health

Importante
- No subas backend/.env real al repositorio.
- No empaquetes node_modules ni .venv.
