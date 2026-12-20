from flask import Flask
from .database import initialize_database
from .routes import api

def create_app() :
    
    app = Flask(__name__)
    
    initialize_database()
    
    app.register_blueprint(api)
    
    return app

