"""Start the local dashboard and the existing FastAPI app in one process."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))

def create_app():
    from starlette.staticfiles import StaticFiles
    from starlette.middleware.exceptions import ExceptionMiddleware
    if not (HERE / 'build-local' / 'index.html').exists():
        raise SystemExit('React build missing. From frontend run npm ci and npm run build.')
    if not (ROOT / 'backend' / 'main.py').is_file():
        raise SystemExit('Place the frontend folder next to backend in RetainIQ. Expected backend/main.py.')
    from backend.main import app as api
    files = ExceptionMiddleware(StaticFiles(directory=HERE / 'build-local', html=True))

    async def dashboard(scope, receive, send):
        # Preserve the real backend's startup and shutdown hooks.
        if scope['type'] != 'http':
            await api(scope, receive, send)
            return
        if scope['path'].startswith('/api/'):
            # /api/predict on the React side maps to /predict in FastAPI.
            route = scope['path'][4:]
            child = {**scope, 'path':route, 'raw_path':route.encode('utf-8')}
            await api(child, receive, send)
            return
        await files(scope, receive, send)

    return dashboard

if __name__ == '__main__':
    import uvicorn
    print('RetainIQ dashboard    http://127.0.0.1:8050/')
    print('Press Ctrl+C in this terminal to stop.')
    uvicorn.run(create_app(), host='127.0.0.1', port=8050)
