"""
API URL Configuration
"""
from django.urls import path
from . import views

urlpatterns = [
    path('chat/', views.chat, name='chat'),
    path('voice/', views.voice_process, name='voice'),
    path('status/', views.status, name='status'),
]
