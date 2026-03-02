# Autocomplete Application

A full-stack web application featuring a rich-text editor (Tiptap) with a real-time, ghost-text autocomplete experience (like GitHub Copilot or Google Docs), powered by Firebase Authentication, FastAPI, and PostgreSQL.

## Features

- **Rich Text Editing:** Built with Tiptap and ProseMirror for a customizable editing experience.
- **Ghost Text Autocomplete:** Intelligent typing suggestions that appear as ghost text inline. Press `Tab` to accept the suggestion. 
- **DOM-Level Tab Interception:** Custom ProseMirror `keydown` listeners perfectly intercept the `Tab` key, preventing browser focus jumping.
- **Firebase Authentication:** Secure login, signup, and password reset flows. API requests are protected using Firebase JWT tokens.
- **FastAPI Backend:** A fast, asynchronous Python backend service verifying Firebase tokens.
- **Database Integration:** Configured to look up words from a PostgreSQL database (with an option to switch to a fast local python dictionary for testing).

---

## 1. Firebase Setup

This project uses Firebase for both frontend user sessions and backend API authentication.

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project and enable **Authentication** (Email/Password provider).
3. **Frontend Configuration:**
   - Go to Project Settings > General > Your Apps and create a Web App.
   - Copy the `firebaseConfig` variables into your `.env` file (see below).
4. **Backend Configuration:**
   - Go to Project Settings > Service Accounts.
   - Click **Generate new private key** and download the JSON file.
   - Save this file to the root of the project as `secrets/serviceAccountkey.json`.

---

## 2. Environment Variables (.env)

The frontend and backend both rely on a single consolidated `.env` file located in the root of the project: `autocomplete/.env`.
Create the file and fill it with your credentials:

```env
# Database Configuration
DATABASE_URL="postgresql://<USER>:<PASSWORD>@localhost:5432/<DB_NAME>"

# Firebase Admin SDK (Backend)
FIREBASE_CREDENTIALS_PATH=secrets/serviceAccountkey.json

# Firebase Client SDK (Frontend / Vite)
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-auth-domain"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```
---

## 3. Database Setup

If you wish to use PostgreSQL instead of the static local dictionary for autocomplete suggestions:

1. Ensure PostgreSQL is installed and running on your local machine.
2. Ensure your `DATABASE_URL` is set correctly in `.env`.
3. Initialize the table schema and seed it with test data:
4. From root directory run the following command in terminal:

```bash
uv sync 
uv run main.py db
```
---

## 4. Running the Application

### Running the Backend (FastAPI)

1. Open a terminal at the root of the project (`autocomplete`).
2. Run the following command:

```bash
uv run main.py backend
```
*The API will be available at `http://localhost:8000`.*

### Running the Frontend (React + Vite)

1. Open a second terminal and run the following command:
2. It will automatically install dependencies and start the Vite development server.

```bash
npm run app
```

*The application will be running at `http://localhost:5173`. Vite is configured to automatically read the `.env` variables from the parent directory.*

---

## Usage

1. Open the frontend URL in your browser.
2. Create an account or log in via the Firebase email interface.
3. Once the editor mounts, begin typing a word (e.g., `hel`). 
4. The editor will pause for 300ms, query the backend securely with your Firebase JWT, and render the remainder of the word (`lo`) as ghost text.
5. Press `Tab` to lock the suggestion into the document.

---
## 🐳 Docker

Before running Docker, complete:

1. [Firebase Setup](#1-firebase-setup)
2. [Environment Variables (.env)](#2-environment-variables-env)

Then start the application:

```bash
docker compose up --build
```
---


## Demo video 


https://github.com/user-attachments/assets/a157c586-129e-456d-883a-5ae077e337d4


---
## Project Structure

```text
Auto-completion/
├── backend/                    # FastAPI backend application
│   ├── auth/                  # Authentication logic & dependencies
│   │   └── dependencies.py
│   ├── autocomplete/          # Autocomplete API routes
│   │   └── router.py
│   ├── routes.py              # Main router aggregator
│   └── main.py                # FastAPI application entrypoint
│
├── db/                         # Database layer
│   ├── session.py             # PostgreSQL session/connection logic
│   ├── crud.py                # Database queries (e.g., get_suggestions)
│   ├── models.py              # PSQLAlchemy models
│   └── migrations/            # Database migration and seed scripts
│       ├── init_db.py         # Create tables
│       └── seed_db.py         # Seed initial data
│               
├── frontend/                   # Vite + Tiptap + React frontend
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── assets/             # Images / static resources
│   │   │
│   │   ├── App.tsx             # Main application component
│   │   ├── App.css             # App styling
│   │
│   ├── Auth.tsx                # Firebase login component
│   ├── Auth.css                # Auth styling
│   │
│   ├── Editor.tsx              # Tiptap editor setup
│   ├── AutocompleteExtension.ts# Custom autocomplete logic
│   │
│   ├── firebase.ts             # Firebase configuration & initialization
│   │
│   ├── index.css               # Global styles
│   └── main.tsx                # React entry point
│
├── index.html                  # Vite HTML entry
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript config
│
├── secrets/                   # Local-only Firebase service credentials
│   └── serviceAccountkey.json # create a folder named secrets and place the file there
│
├── .env.example               # Template for required env vars
├── .gitignore                 # Ignored files
├── main.py                    # Root CLI (optional dev commands)
└── README.md                  # Project documentation
