# meeting-copilot-extension

Azure-first monorepo for an AI-powered meeting copilot with:
- Chrome extension (Manifest V3)
- SaaS web app
- FastAPI backend
- Shared packages

## Apps

- `apps/extension` — Chrome extension client
- `apps/web` — Next.js SaaS app
- `apps/api` — FastAPI backend

## Requirements

- Node.js 20+
- pnpm 10+
- Python 3.11+

## Quick start

```bash
pnpm install
pnpm --filter @meeting-copilot/web dev
```

For the API:

```bash
cd apps/api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```