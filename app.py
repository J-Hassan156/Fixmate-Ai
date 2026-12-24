import os
import sys

sys.path.append(os.path.join(os.path.dirname(__file__), "server"))

from server.app import app
