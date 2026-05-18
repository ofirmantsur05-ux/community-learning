import sys
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier

def calculate_quality_score(video):
    """
    מחשב ציון איכות המבוסס על היחס בין לייקים ותגובות לכמות הצפיות
    """
    try:
        views = int(video.get('viewCount', 0))
        likes = int(video.get('likeCount', 0))
        comments = int(video.get('commentCount', 0))

        if views < 100:
            return 0
        
        score = ((likes + (comments * 2)) / views) * 100
        return round(score, 2)
    except:
        return 0

def classify_videos():
    # המילים והביטויים המורחבים מחולקים ל-3 רמות (25 דוגמאות לכל רמה)
    train_texts = [
        #Beginner -0
        "seconds",
        "minutes",
        "Introduction to programming for beginners", 
        "Basic HTML and CSS tutorial", 
        "Starting with JavaScript from scratch",
        "Python for absolute beginners",
        "Java crash course in 10 minutes",
        "C++ step by step intro for dummies",
        "Hello World nodejs basics",
        "Learn Git in seconds easy tutorial",
        "SQL commands overview for newcomers",
        "Computer networks fundamentals entry level",
        "Easy CSS flexbox layout guide",
        "What is an IP address simple explanation",
        "How to install Python and VS Code",
        "Programming logic for first time learners",
        "Basic routing concepts and packet shifting",
        "Cisco packet tracer setup walkthrough",
        "Introduction to variables and data types",
        "Very short overview of web development",
        "How to write your very first script",
        "Web development 101 ultimate entry guide",
        "Getting started with command line terminal",
        "Basic object creation in JS for beginners",
        "Simple database tables and select queries",

        #Intermediate - 1
        "Building a project with Node.js and Express",
        "Full stack web development guide with Angular",
        "REST API tutorial with authentication and CRUD",
        "Object oriented programming OOP best practices",
        "Database design and integration practical guide",
        "Angular state management and routing",
        "Express middleware and route protection",
        "Connecting frontend to backend server app",
        "How to use async await and promises cleanly",
        "Implementing JWT authentication in node apps",
        "Creating custom components and services",
        "Form validation and dynamic tables implementation",
        "Working with relational databases MySQL workbench",
        "Structuring an MVC application architecture",
        "Configuring custom static routing RIPv2 protocol",
        "Building a weather application with third party API",
        "How to write complex join queries in SQL",
        "Error handling patterns in intermediate server apps",
        "Configuring intermediate network subnets and VLANs",
        "Inter-VLAN routing setup using network switches",
        "Creating reusable interface modules in typescript",
        "Token based session management step by step",
        "Using environment variables securely in backend",
        "Creating clean relational schemas for users",
        "Parsing JSON responses and mapping entity objects",

        # Advanced - 2
        "Advanced System Architecture and Microservices",
        "Deep dive into Neural Networks and AI",
        "Expert level SQL query optimization",
        "Complex algorithms and data structures for seniors",
        "Cryptography and encryption protocols RSA in depth",
        "Performance tuning and scalability for huge applications",
        "Production deployment with CI/CD pipelines",
        "Memory management and fixing leaks in production",
        "Distributed tracing and event driven architecture",
        "Advanced discrete logarithms and Diffie Hellman math",
        "Implementing custom secure Access Control Lists ACL",
        "Deep learning model training optimization hyperparameters",
        "High performance data indexing and caching strategies",
        "Advanced concurrency patterns and multi threading",
        "Evaluating random forest classifier decision boundaries",
        "Enterprise grade security auditing and penetration testing",
        "Building a real time analytics streaming engine",
        "Automated deployment using Kubernetes orchestration",
        "Advanced cryptographic signature verification mechanisms",
        "Mathematical matrix transformations and linear algebra proofs",
        "Asynchronous network socket communication low level",
        "Reverse engineering complex algorithms and exploits",
        "Database replication mirroring and clustering solutions",
        "Optimizing heavy algorithmic computation execution times",
        "Designing highly available fault tolerant cloud infrastructures"
    ]
    
    # 0 = Beginner (25), 1 = Intermediate (25), 2 = Advanced (25)
    train_labels = [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2
    ]

    vectorizer = TfidfVectorizer()
    X_train = vectorizer.fit_transform(train_texts)

    model = RandomForestClassifier(n_estimators=100)
    model.fit(X_train, train_labels)

    try:
        input_data = sys.stdin.read()
        if not input_data:
            return
        
        videos = json.loads(input_data)
        titles = [video['title'] for video in videos]
        
        X_input = vectorizer.transform(titles)
        predictions = model.predict(X_input)

        for i, video in enumerate(videos):
            # מיפוי התוצאות ל-3 הרמות החדשות
            if predictions[i] == 2:
                video['difficulty'] = "Advanced"
            elif predictions[i] == 1:
                video['difficulty'] = "Intermediate"
            else:
                video['difficulty'] = "Beginner"
            
            video['quality_score'] = calculate_quality_score(video)
            
            if video['quality_score'] >= 4.0:
                video['recommendation'] = "מומלץ!!"
            elif video['quality_score'] >= 2.0:
                video['recommendation'] = "טוב"
            else:
                video['recommendation'] = "בסדר"

        videos.sort(key=lambda x: x['quality_score'], reverse=True)
        
        print(json.dumps(videos))

    except Exception as e:
        print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    classify_videos()