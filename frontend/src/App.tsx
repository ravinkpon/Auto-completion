import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { Auth } from './Auth';
import { Editor } from './Editor';
import './App.css';

function App() {
  const [user, setUser] = useState<User | null>(null);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Tiptap Autocomplete</h1>
        <p>Start typing to see autocomplete from FastAPI + PostgreSQL</p>
      </header>

      <main className="app-main">
        <Auth onAuthChange={(u) => setUser(u)} />

        {user ? (
          <div className="editor-section">
            <Editor />
            <div className="hint-text">
              Type a word (e.g. "hel") and wait a moment. Press <code>Tab</code> to complete when ghost text appears.
            </div>
          </div>
        ) : (
          <div className="login-prompt">
            Please log in to use the editor. The backend requires a valid Firebase token.
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
