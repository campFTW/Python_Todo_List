from flask import Flask
from .database import initialize_database


def create_app() :
    
    app = Flask(__name__)
    
    initialize_database()
    
    return app

