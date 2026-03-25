"""
Nova AI - Advanced AI Voice Assistant API Views
"""
import re
import random
import os
from datetime import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

# Import requests for API
import requests

import os
GROQ_API_KEY = os.environ.get('GROQ_API_KEY', '')
GROQ_AVAILABLE = True

# Simple AI Brain (works without external API)
class AIBrain:
    """AI Brain with extensive knowledge base and OpenAI integration"""
    
    def __init__(self):
        self.conversation_history = []
        self.use_groq = GROQ_AVAILABLE and GROQ_API_KEY and GROQ_API_KEY != 'your-groq-api-key-here'
        
        if self.use_groq:
            print("[Groq] Using Groq API for AI responses")
        else:
            print("[Local] Using local knowledge base (add Groq API key for unlimited AI)")
        
        # Local knowledge base (fallback)
        self.knowledge = {
            'ai': 'Artificial Intelligence (AI) is a branch of computer science that enables machines to mimic human intelligence. It includes machine learning, deep learning, NLP, and computer vision.',
            'machine learning': 'Machine Learning is a subset of AI that enables systems to learn from data without explicit programming. Types include supervised, unsupervised, and reinforcement learning.',
            'deep learning': 'Deep Learning uses neural networks with multiple layers. It powers image recognition, speech recognition, and NLP. Key architectures include CNNs, RNNs, and Transformers.',
            'python': 'Python is a high-level programming language known for simplicity. It supports multiple paradigms and has extensive libraries for AI/ML, web development, and data analysis.',
            'javascript': 'JavaScript is a versatile language for web development. It enables interactive web pages and powers Node.js for server-side applications.',
            'react': 'React is a JavaScript library for building UIs, developed by Facebook. It uses component-based architecture and virtual DOM for efficient rendering.',
            'django': 'Django is a high-level Python web framework for rapid development. It follows MVC pattern and includes authentication, admin panel, and ORM.',
            'blockchain': 'Blockchain is a distributed ledger technology for secure, transparent record-keeping. It powers cryptocurrencies and is used for supply chain, voting, and smart contracts.',
            'quantum computing': 'Quantum computing uses quantum mechanics for computations. Quantum computers solve certain problems faster than classical computers.',
            'cybersecurity': 'Cybersecurity protects systems from digital attacks. Key areas include network security, application security, and information security.',
            'web development': 'Web development involves creating websites and web applications. Key technologies: HTML, CSS, JavaScript, and frameworks like React, Angular, Vue.',
            'data science': 'Data Science combines statistics, programming, and domain knowledge to extract insights from data. Key tools: Python, R, SQL, and ML libraries.',
            'cloud computing': 'Cloud computing delivers computing services over the internet. Major providers: AWS, Google Cloud, Azure. Services include IaaS, PaaS, and SaaS.',
            'internet of things': 'IoT connects physical devices to the internet. Applications: smart homes, wearable devices, industrial automation, and smart cities.',
            '5g': '5G is the fifth generation of mobile networks. It offers faster speeds, lower latency, and supports more connected devices than 4G.'
        }
        
        self.jokes = [
            "Why do programmers prefer dark mode? Because light attracts bugs!",
            "A SQL query walks into a bar, walks up to two tables and asks... 'Can I join you?'",
            "Why did the developer go broke? Because he used up all his cache!",
            "Why do Java developers wear glasses? Because they can't C#!",
            "There are only 10 types of people in the world: those who understand binary and those who don't.",
            "What do you call a fake noodle? An Impasta!",
            "Why was the JavaScript developer sad? Because he didn't Node how to Express himself!",
            "A programmer's wife tells him: 'Get a loaf of bread. If they have eggs, get a dozen.' He comes home with 12 loaves.",
            "Why did the scarecrow become a successful developer? Because he was outstanding in his field!"
        ]
        
        self.facts = [
            "The first computer bug was an actual moth found in the Mark II computer in 1947.",
            "Python is named after Monty Python, not the snake.",
            "JavaScript was created in just 10 days in 1995.",
            "The first website is still online at info.cern.ch.",
            "Django was named after jazz guitarist Django Reinhardt.",
            "The term 'bug' was popularized by Admiral Grace Hopper.",
            "Quantum computers can solve certain problems in minutes that would take supercomputers thousands of years."
        ]

    def process(self, user_input):
        """Process user input and generate response"""
        
        text = user_input.lower().strip()
        
        # If Groq is available, use it for general questions
        if self.use_groq and not any(keyword in text for keyword in ['time', 'date', 'joke', 'fun fact', 'flip coin', 'roll dice', 'calculate', 'who are you', 'what is your name', 'hello', 'hi', 'hey', 'goodbye', 'bye', 'thank']):
            try:
                headers = {
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type": "application/json"
                }
                data = {
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": "You are Nova, a helpful AI voice assistant. Give concise, friendly answers."},
                        {"role": "user", "content": user_input}
                    ],
                    "max_tokens": 150,
                    "temperature": 0.7
                }
                response = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=data)
                
                if response.status_code == 200:
                    return {'response': response.json()["choices"][0]["message"]["content"], 'intent': 'groq'}
                else:
                    print(f"Groq API error HTTP {response.status_code}: {response.text}")
            except Exception as e:
                print(f"Groq error: {e}")
        
        # Greetings
        if any(word in text for word in ['hello', 'hi', 'hey', 'greetings', 'good morning']):
            responses = [
                "Hello! I'm Nova, your AI assistant. How can I help you today?",
                "Hi there! I'm ready to assist you. What would you like to know?",
                "Welcome! I can help with technical questions, provide information, and more!"
            ]
            return {'response': random.choice(responses), 'intent': 'greeting'}
        
        # Who are you / About
        if any(phrase in text for phrase in ['who are you', 'what is your name', 'about yourself', 'tell me about yourself']):
            return {
                'response': "I am Nova, an advanced AI voice assistant. I can help you with programming, technology, science, math, and much more! Just ask me anything.",
                'intent': 'about'
            }
        
        # Capabilities
        if any(phrase in text for phrase in ['what can you do', 'your capabilities', 'help me with']):
            return {
                'response': "I can help with: programming (Python, JavaScript, React, Django), AI & machine learning, web development, databases, mathematics, science, telling jokes, fun facts, and much more!",
                'intent': 'capabilities'
            }
        
        # Knowledge queries
        for key, value in self.knowledge.items():
            if key in text:
                return {'response': value, 'intent': 'knowledge'}
        
        # Time
        if 'time' in text and ('what' in text or 'current' in text):
            now = datetime.now()
            return {
                'response': f"The current time is {now.strftime('%I:%M %p')}",
                'intent': 'time'
            }
        
        # Date
        if any(word in text for word in ['date', 'day', 'today']):
            now = datetime.now()
            return {
                'response': f"Today is {now.strftime('%A, %B %d, %Y')}",
                'intent': 'date'
            }
        
        # Jokes
        if any(word in text for word in ['joke', 'funny', 'laugh', 'humor']):
            return {
                'response': random.choice(self.jokes),
                'intent': 'joke'
            }
        
        # Fun facts
        if any(phrase in text for phrase in ['fun fact', 'interesting', 'did you know', 'random fact']):
            return {
                'response': random.choice(self.facts),
                'intent': 'fact'
            }
        
        # Calculations
        calc_result = self._calculate(text)
        if calc_result:
            return {'response': calc_result, 'intent': 'calculation'}
        
        # Flip coin
        if any(phrase in text for phrase in ['flip coin', 'heads or tails']):
            result = random.choice(['Heads', 'Tails'])
            return {'response': f"I flipped a coin: **{result}**!", 'intent': 'game'}
        
        # Roll dice
        if any(word in text for word in ['dice', 'roll']):
            roll = random.randint(1, 6)
            return {'response': f"You rolled a **{roll}**!", 'intent': 'game'}
        
        # Thanks
        if any(word in text for word in ['thank', 'thanks', 'appreciate']):
            return {
                'response': "You're welcome! Happy to help. Is there anything else?",
                'intent': 'gratitude'
            }
        
        # Goodbye
        if any(word in text for word in ['bye', 'goodbye', 'see you', 'later', 'quit']):
            return {
                'response': "Goodbye! It was great chatting. Come back anytime!",
                'intent': 'farewell'
            }
        
        # Default - answer from Groq or local knowledge
        if self.use_groq:
            try:
                headers = {
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type": "application/json"
                }
                data = {
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": "You are Nova, a helpful AI voice assistant. Give concise, friendly answers."},
                        {"role": "user", "content": user_input}
                    ],
                    "max_tokens": 150,
                    "temperature": 0.7
                }
                response = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=data)
                
                if response.status_code == 200:
                    return {'response': response.json()["choices"][0]["message"]["content"], 'intent': 'groq'}
                else:
                    print(f"Groq API error HTTP {response.status_code}: {response.text}")
            except Exception as e:
                print(f"Groq error: {e}")
        
        return {
            'response': f"That's an interesting question about '{user_input}'. I have knowledge about programming, AI, web development, science, and many other topics. Could you ask me something more specific, or try a different question?",
            'intent': 'question'
        }
    
    def _calculate(self, text):
        """Process math expressions"""
        # Addition
        match = re.search(r'(\d+)\s*\+\s*(\d+)', text)
        if match:
            result = int(match.group(1)) + int(match.group(2))
            return f"{match.group(1)} + {match.group(2)} = {result}"
        
        # Subtraction
        match = re.search(r'(\d+)\s*-\s*(\d+)', text)
        if match:
            result = int(match.group(1)) - int(match.group(2))
            return f"{match.group(1)} - {match.group(2)} = {result}"
        
        # Multiplication
        match = re.search(r'(\d+)\s*[*x]\s*(\d+)', text)
        if match:
            result = int(match.group(1)) * int(match.group(2))
            return f"{match.group(1)} × {match.group(2)} = {result}"
        
        # Division
        match = re.search(r'(\d+)\s*/\s*(\d+)', text)
        if match:
            num1, num2 = int(match.group(1)), int(match.group(2))
            if num2 != 0:
                result = num1 / num2
                return f"{num1} ÷ {num2} = {result}"
        
        return None


# Singleton
ai_brain = AIBrain()


@api_view(['POST'])
def chat(request):
    """Chat endpoint"""
    if request.method == 'POST':
        try:
            user_input = request.data.get('message', '')
            if not user_input:
                return Response({'error': 'Message required'}, status=status.HTTP_400_BAD_REQUEST)
            
            result = ai_brain.process(user_input)
            result['timestamp'] = datetime.now().isoformat()
            return Response(result)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    return Response({'error': 'Method not allowed'}, status=status.HTTP_405_METHOD_NOT_ALLOWED)


from django.http import HttpResponse

def home(request):
    """Home page"""
    return HttpResponse("Welcome to Nova AI Voice Assistant - API is running!")


@api_view(['GET'])
def status(request):
    """Health check"""
    return Response({
        'status': 'online',
        'service': 'Nova AI Voice Assistant',
        'version': '3.0',
        'timestamp': datetime.now().isoformat()
    })


@api_view(['POST'])
def voice_process(request):
    """Voice processing endpoint"""
    if request.method == 'POST':
        try:
            user_input = request.data.get('text', '')
            result = ai_brain.process(user_input)
            result['voice_enabled'] = True
            return Response(result)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    return Response({'error': 'Method not allowed'}, status=status.HTTP_405_METHOD_NOT_ALLOWED)
