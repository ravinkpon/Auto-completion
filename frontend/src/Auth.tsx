import React, { useState, useEffect } from "react";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
} from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "./firebase";
import "./Auth.css";

export const Auth: React.FC<{
    onAuthChange: (user: User | null) => void;
}> = ({ onAuthChange }) => {
    const [user, setUser] = useState<User | null>(null);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot_password'>('login');
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            onAuthChange(currentUser);
        });
        return () => unsubscribe();
    }, [onAuthChange]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);
        try {
            if (authMode === 'login') {
                await signInWithEmailAndPassword(auth, email, password);
            } else if (authMode === 'signup') {
                if (password !== confirmPassword) {
                    setError("Passwords do not match.");
                    return;
                }
                await createUserWithEmailAndPassword(auth, email, password);
            } else if (authMode === 'forgot_password') {
                await sendPasswordResetEmail(auth, email);
                setMessage("Password reset email sent! Check your inbox.");
                setAuthMode('login'); // Return to login screen afterwards
            }
        } catch (err: any) {
            if (err.code === 'auth/invalid-credential' || err.message.includes('auth/invalid-credential')) {
                setError("Please retry with your correct login credentials.");
            } else {
                setError(err.message);
            }
        }
    };


    const handleLogout = async () => {
        await signOut(auth);
    };

    if (user) {
        return (
            <div className="auth-container logged-in">
                <span>Welcome, {user.email}</span>
                <button onClick={handleLogout} className="btn logout-btn">Logout</button>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <h2>
                {authMode === 'login' && "Login to use the Editor"}
                {authMode === 'signup' && "Sign Up for the Editor"}
                {authMode === 'forgot_password' && "Reset Password"}
            </h2>
            <form onSubmit={handleSubmit} className="auth-form">
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                {authMode !== 'forgot_password' && (
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                )}

                {authMode === 'signup' && (
                    <input
                        type="password"
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                )}

                <button type="submit" className="btn primary-btn">
                    {authMode === 'login' && "Login"}
                    {authMode === 'signup' && "Sign Up"}
                    {authMode === 'forgot_password' && "Send Reset Link"}
                </button>
            </form>
            {error && <p className="error">{error}</p>}
            {message && <p className="success" style={{ color: 'green', marginTop: '10px' }}>{message}</p>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '15px', alignItems: 'center' }}>
                <button
                    type="button"
                    className="btn toggle-btn"
                    onClick={() => {
                        setAuthMode(authMode === 'login' ? 'signup' : 'login');
                        setError(null);
                        setMessage(null);
                        setPassword("");
                        setConfirmPassword("");
                    }}
                    style={{ margin: 0 }}
                >
                    {authMode === 'login'
                        ? "Need an account? Sign up"
                        : "Already have an account? Login"}
                </button>

                {authMode === 'login' && (
                    <button
                        type="button"
                        className="btn toggle-btn forgot-btn"
                        onClick={() => {
                            setAuthMode('forgot_password');
                            setError(null);
                            setMessage(null);
                        }}
                        style={{ margin: 0, fontSize: '0.9em', color: '#666' }}
                    >
                        Forgot Password?
                    </button>
                )}
            </div>

        </div>
    );
};
