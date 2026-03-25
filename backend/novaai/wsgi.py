"""
WSGI config for Nova AI project.
"""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'novaai.settings')

application = get_wsgi_application()
