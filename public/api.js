// Thin API client for the Firebase backend.
//
// main.py exposes a single https_fn.on_request named `api_backend` that
// dispatches into a Flask app with graph_bp mounted at `/api`, so graph_bp's
// `/budget` route lives at `<function root>/api/budget`.

const PROJECT_ID = 'budgeting-app-benjamin';
const REGION = 'us-central1';
const FUNCTION_NAME = 'api_backend';

const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);

const FUNCTIONS_BASE_URL = isLocal
  ? `http://127.0.0.1:5001/${PROJECT_ID}/${REGION}/${FUNCTION_NAME}`
  : `https://${REGION}-${PROJECT_ID}.cloudfunctions.net/${FUNCTION_NAME}`;

// Sends a { categories, proportions } breakdown to the backend so it can
// generate the pi graph server-side.
export async function sendMonthlyBreakdown({ categories, proportions }) {
  const response = await fetch(`${FUNCTIONS_BASE_URL}/api/budget`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ catagories: categories, proportions }),
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get('content-type') ?? '';
  return contentType.includes('application/json') ? response.json() : response.blob();
}
