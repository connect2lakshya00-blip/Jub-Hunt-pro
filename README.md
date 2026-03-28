# Job Finder & Auto Apply

A full-stack web app that scrapes job listings, lets you filter them, and auto-applies using Puppeteer.

---

## Setup Instructions

### 1. Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- A Telegram bot token (optional, for alerts)
- A Gmail app password (optional, for email alerts)

### 2. Install dependencies
```bash
cd job-finder/backend
npm install
```

### 3. Configure environment
Edit `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/jobfinder
TELEGRAM_BOT_TOKEN=<your bot token from @BotFather>
TELEGRAM_CHAT_ID=<your chat ID>
EMAIL_USER=your@gmail.com
EMAIL_PASS=<Gmail app password>
JWT_SECRET=any_random_string
```

### 4. (Optional) Add a dummy resume for auto-apply
Place a file named `dummy_resume.pdf` in the `backend/` folder.

### 5. Start the server
```bash
npm run dev   # with auto-reload
# or
npm start
```

### 6. Open the app
Visit `http://localhost:5000` in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /jobs | All jobs |
| POST | /jobs/filter | Filter by role/skills/location |
| POST | /jobs/save | Save a job (auth required) |
| GET | /jobs/saved | Get saved jobs (auth required) |
| GET | /jobs/applied | Get applied jobs (auth required) |
| POST | /auth/signup | Register |
| POST | /auth/login | Login |
| POST | /apply | Auto-apply to a job |

---

## Telegram Bot Setup
1. Message @BotFather on Telegram → `/newbot`
2. Copy the token into `.env`
3. Message your bot once, then visit:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
4. Copy the `chat.id` value into `TELEGRAM_CHAT_ID`

## Gmail Setup
1. Enable 2FA on your Google account
2. Go to Google Account → Security → App Passwords
3. Generate a password for "Mail" and paste it into `EMAIL_PASS`

---

## Notes
- Scrapers fall back to mock data if sites block requests (common in dev)
- Auto-apply works best on Internshala; other sites may need manual submission
- Set `headless: false` in `autoApply.js` to watch Puppeteer in action
