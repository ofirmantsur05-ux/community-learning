const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const { spawn } = require('child_process');
const app = express();

app.use(cors()); 
app.use(express.json()); 

const { google } = require('googleapis');
const youtube = google.youtube('v3');

const API_KEY = 'AIzaSyAHUlkeL1Z9mPFu4GahuvSpMLegVc0Dh8s';

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Ofir_5042', 
    database: 'community_learning'
});

db.connect(err => {
    if (err) {
        console.error('שגיאה בחיבור ל-MySQL:', err);
        return;
    }
    console.log('השרת מחובר ל-MySQL בהצלחה!');
});


app.get('/api/courses/:userId', (req, res) => {
    const userId = req.params.userId;
    const sql = "SELECT * FROM courses WHERE user_id = ?";
    db.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/api/courses/save', (req, res) => {
    const { title, url, thumbnail, difficulty, userId, quality_score } = req.body;
    
    if (!title || !url || !userId) {
        return res.status(400).json({ error: 'חסרים נתונים' });
    }

    const sql = "INSERT INTO courses (title, url, thumbnail, difficulty, user_id, quality_score) VALUES (?, ?, ?, ?, ?, ?)";
    
    db.query(sql, [title, url, thumbnail, difficulty, userId, quality_score || 0], (err, result) => {
        if (err) return res.status(500).json(err);
        res.status(201).json({ message: 'נשמר' });
    });
});

const bcrypt = require('bcrypt');
const saltRounds = 10;

app.post('/api/register', async (req, res) => {
    const { name, email, password, interests } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'חובה למלא שם, אימייל וסיסמה' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const sql = "INSERT INTO users (name, email, password, interests) VALUES (?, ?, ?, ?)";
        
        db.query(sql, [name, email, hashedPassword, interests], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'האימייל כבר רשום' });
                return res.status(500).json({ error: 'שגיאת שרת' });
            }
            res.status(201).json({ message: 'משתמש נרשם!', userId: result.insertId });
        });
    } catch (error) {
        return res.status(500).json({ error: 'שגיאה בתהליך אבטחת הסיסמה' });
    }
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ?";
    
    db.query(sql, [email], async (err, results) => {
        if (err) return res.status(500).json({ error: 'שגיאת שרת' });

        if (results.length === 0) {
            return res.status(401).json({ error: 'פרטים שגויים' });
        }

        const user = results[0];

        try {
            const isMatch = await bcrypt.compare(password, user.password);

            if (isMatch) {
                delete user.password;
                res.json({ message: 'מחובר', user: user });
            } else {
                res.status(401).json({ error: 'פרטים שגויים' });
            }
        } catch (error) {
            res.status(500).json({ error: 'שגיאה בתהליך האימות' });
        }
    });
});

app.get('/api/admin/fetch-videos', async (req, res) => {
    let searchQuery = req.query.q || '';
    const technicalScope = " programming computer science tutorial";
    const finalQuery = searchQuery + technicalScope;

    try {
        const searchResponse = await youtube.search.list({
            key: API_KEY,
            part: 'snippet',
            q: finalQuery,
            maxResults: 10,
            type: 'video',
            videoCategoryId: '28'
        });

        const videoIds = searchResponse.data.items.map(v => v.id.videoId).join(',');

        const statsResponse = await youtube.videos.list({
            key: API_KEY,
            part: 'snippet,statistics',
            id: videoIds
        });

        const videos = statsResponse.data.items.map(v => ({
            title: v.snippet.title,
            description: v.snippet.description,
            url: `https://www.youtube.com/watch?v=${v.id}`,
            thumbnail: v.snippet.thumbnails.high.url,
            viewCount: v.statistics.viewCount || 0,
            likeCount: v.statistics.likeCount || 0,
            commentCount: v.statistics.commentCount || 0
        }));

        const pythonProcess = spawn('python', ['classifier.py']);
        pythonProcess.stdin.write(JSON.stringify(videos));
        pythonProcess.stdin.end();

        let dataString = '';
        pythonProcess.stdout.on('data', (data) => dataString += data.toString());
        pythonProcess.stdout.on('end', () => {
            try {
                const classifiedVideos = JSON.parse(dataString);
                res.json(classifiedVideos); 
            } catch (e) {
                res.status(500).json({ error: 'שגיאה בעיבוד הנתונים מה-AI' });
            }
        });
    } catch (error) {
        console.error("YouTube API Error:", error);
        res.status(500).json({ error: 'YouTube Error' });
    }
});

app.delete('/api/admin/users/:id', (req, res) => {
    const sql = "DELETE FROM users WHERE id = ?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: 'נמחק' });
    });
});

app.get('/api/admin/users', (req, res) => { 
    db.query("SELECT * FROM users", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.delete('/api/courses/:id', (req, res) => {
    const courseId = req.params.id;
    
    db.query("DELETE FROM courses WHERE id = ?", [courseId], (err, result) => {
        if (err) return res.status(500).send(err);

        db.query("ALTER TABLE courses AUTO_INCREMENT = 1", (err) => {
            res.json({ message: 'נמחק והמונה עודכן' });
        });
    });
});

app.put('/api/admin/users/:id/role', (req, res) => {
    const userId = req.params.id;
    const { newRole } = req.body;

    const sql = "UPDATE users SET role = ? WHERE id = ?";
    db.query(sql, [newRole, userId], (err, result) => {
        if (err) {
            console.error('שגיאה בעדכון תפקיד:', err);
            return res.status(500).json({ error: 'שגיאה בעדכון התפקיד' });
        }
        res.json({ message: 'התפקיד עודכן בהצלחה' });
    });
});

app.get('/api/community/partners/:userId', (req, res) => {
    const userId = req.params.userId;

    const userSql = "SELECT interests FROM users WHERE id = ?";
    db.query(userSql, [userId], (err, userResult) => {
        if (err || userResult.length === 0) return res.status(500).json({ error: "משתמש לא נמצא" });

        const myInterestsRaw = userResult[0].interests;
        if (!myInterestsRaw || myInterestsRaw.trim() === "") return res.json([]);

        const interestsArray = myInterestsRaw.split(',').map(i => i.trim()).filter(i => i !== "");

        const conditions = interestsArray.map(() => "interests LIKE ?").join(" OR ");
        const searchTerms = interestsArray.map(item => `%${item}%`);

        const matchSql = `
            SELECT id, name, email, interests 
            FROM users 
            WHERE id != ? 
            AND interests IS NOT NULL 
            AND interests != '' 
            AND (${conditions})
        `;

        const queryParams = [userId, ...searchTerms];

        db.query(matchSql, queryParams, (err, partners) => {
            if (err) {
                console.error("SQL Error:", err);
                return res.status(500).json(err);
            }
            res.json(partners);
        });
    });
});

app.put('/api/users/update-interests', (req, res) => {
    const { userId, interests } = req.body;

    if (!userId) {
        return res.status(400).json({ error: "Missing user ID" });
    }

    const sql = "UPDATE users SET interests = ? WHERE id = ?";
    db.query(sql, [interests, userId], (err, result) => {
        if (err) {
            console.error("Error updating interests:", err);
            return res.status(500).json(err);
        }
        res.json({ message: "תחומי העניין שלך עודכנו!", interests });
    });
});

app.post('/api/messages/send', (req, res) => {
    const { senderId, receiverId, messageText } = req.body;

    if (!senderId || !receiverId || !messageText) {
        return res.status(400).json({ error: "Missing fields" });
    }

    const sql = "INSERT INTO messages (sender_id, receiver_id, message_text) VALUES (?, ?, ?)";
    db.query(sql, [senderId, receiverId, messageText], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "ההודעה נשלחה בהצלחה!" });
    });
});

app.get('/api/messages/inbox/:userId', (req, res) => {
    const userId = req.params.userId;
    const sql = `
        SELECT m.*, u.name AS sender_name 
        FROM messages m 
        JOIN users u ON m.sender_id = u.id 
        WHERE m.receiver_id = ? 
        ORDER BY m.sent_at DESC
    `;
    db.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});