import os

from firebase_functions import https_fn, options
from firebase_admin import initialize_app, credentials
from flask import Flask

from graph import graph_bp

_app = Flask(__name__)
_app.register_blueprint(graph_bp, url_prefix='/api')



_key_path = os.path.join(os.path.dirname(__file__), '..', 'firebase_private_key.json')
if os.path.exists(_key_path):
    initialize_app(credentials.Certificate(_key_path))
else:
    initialize_app(options={"projectId": "budgeting-app-benjamin"})



@https_fn.on_request(
    cors=options.CorsOptions(cors_origins="*", cors_methods=["GET", "POST", "OPTIONS"]),
)
def api_backend(req: https_fn.Request) -> https_fn.Response:
    with _app.request_context(req.environ):
        return _app.full_dispatch_request()




if __name__ == "__main__":
    _app.run(debug=True, port=8080)