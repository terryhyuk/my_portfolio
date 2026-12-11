import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Guestbook.css';

export default function Guestbook() {
    const entriesRef = useRef(null);

    // 1. State management for guestbook entries, input fields, and user password
    const [guestbooks, setGuestbooks] = useState([]);
    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [userPw, setUserPw] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [createError, setCreateError] = useState(false);
    const [posting, setPosting] = useState(false);

    // Edit state for specific entry
    const [editingId, setEditingId] = useState(null);
    const [editContent, setEditContent] = useState('');
    const [editUserPw, setEditUserPw] = useState('');

    // Check if user is logged in as admin
    const isAdmin = !!localStorage.getItem('access_token');

    // 2. Fetch guestbook entries from the backend API (GET)
    const fetchGuestbooks = useCallback(() => {
        fetch('https://my-portfolio-ganv.onrender.com/guestbook/')
            .then((res) => {
                if (!res.ok) throw new Error('Failed to load entries');
                return res.json();
            })
            .then((data) => {
                setGuestbooks(data);
                setLoadError(false);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error loading guestbook:', err);
                setLoadError(true);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchGuestbooks();
    }, [fetchGuestbooks]);

    useEffect(() => {
        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('guestbook-entry--revealed');
                    observer.unobserve(entry.target);
                }
            }
        }, { threshold: 0.05 });
        entriesRef.current?.querySelectorAll('.guestbook-entry:not(.guestbook-entry--revealed)').forEach(entry => observer.observe(entry));
        return () => observer.disconnect();
    }, [guestbooks]);

    // 3. Send a new guestbook entry with user_pw to the backend on submit (POST)
    const handleSubmit = (e) => {
        e.preventDefault();
        if (posting) return;
        setPosting(true);
        setCreateError(false);

        fetch('https://my-portfolio-ganv.onrender.com/guestbook/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, content, user_pw: userPw }),
        })
            .then((res) => {
                if (!res.ok) throw new Error('Failed to create entry');
                return res.json();
            })
            .then(() => {
                setName('');
                setContent('');
                setUserPw('');
                fetchGuestbooks();
            })
            .catch((err) => {
                console.error('Error creating guestbook entry:', err);
                setCreateError(true);
            })
            .finally(() => setPosting(false));
    };

    // 4. Handle Delete (Admin Only, requires JWT)
    const handleDelete = (guestId) => {
        if (!window.confirm('Are you sure you want to delete this entry?')) return;

        const token = localStorage.getItem('access_token');
        fetch(`https://my-portfolio-ganv.onrender.com/guestbook/${guestId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            },
        })
            .then((res) => {
                if (!res.ok) throw new Error('Failed to delete');
                fetchGuestbooks();
            })
            .catch((err) => {
                console.error('Error deleting guestbook:', err);
                alert('Failed to delete entry.');
            });
    };

    // 5. Handle Update (Author verification via user_pw)
    const handleUpdate = (guestId) => {
        if (!editContent || !editUserPw) {
            alert('Please enter your message and password to update!');
            return;
        }

        fetch(`https://my-portfolio-ganv.onrender.com/guestbook/${guestId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_pw: editUserPw, content: editContent }),
        })
            .then((res) => {
                if (!res.ok) {
                    if (res.status === 403) throw new Error('Incorrect password.');
                    throw new Error('Failed to update');
                }
                return res.json();
            })
            .then(() => {
                setEditingId(null);
                setEditContent('');
                setEditUserPw('');
                fetchGuestbooks();
                alert('Successfully updated!');
            })
            .catch((err) => {
                console.error('Error updating guestbook:', err);
                alert(err.message === 'Incorrect password.' ? 'Incorrect password!' : 'Failed to update entry.');
            });
    };

    return (
        <div className="guestbook-page">
            <div className="guestbook-sky" aria-hidden="true" />
            <main className="guestbook-shell">
                <Link className="guestbook-back" to="/">← Back to portfolio</Link>
                <header className="guestbook-heading">
                    <h1>Guestbook<span>.</span></h1>
                    <p>Leave a note about your visit or a project that caught your eye.</p>
                </header>

                <form className="guestbook-panel guestbook-form" aria-labelledby="new-entry-title" onSubmit={handleSubmit}>
                    <h2 id="new-entry-title">Leave a message</h2>
                    <div className="guestbook-fields">
                        <label>
                            Name
                            <input autoComplete="name" value={name} onChange={e => setName(e.target.value)} required />
                        </label>
                        <label>
                            Entry password
                            <input type="password" autoComplete="new-password" aria-describedby="guestbook-password-help" value={userPw} onChange={e => setUserPw(e.target.value)} required />
                        </label>
                    </div>
                    <p className="guestbook-hint" id="guestbook-password-help">Keep this password to edit your message later.</p>
                    <label>
                        Message
                        <textarea rows={4} value={content} onChange={e => setContent(e.target.value)} required />
                    </label>
                    {createError && <p className="guestbook-error" role="alert">Your message couldn’t be posted. Please try again.</p>}
                    <button className="guestbook-button guestbook-button--primary" type="submit" disabled={posting}>{posting ? 'Posting…' : 'Post message'}</button>
                </form>

                <section className="guestbook-entries" ref={entriesRef} aria-labelledby="guestbook-entries-title" aria-busy={loading}>
                    <h2 id="guestbook-entries-title">Entries</h2>
                    {loading && <p className="guestbook-status" role="status">Loading entries…</p>}
                    {loadError && (
                        <div className="guestbook-status" role="status">
                            <p>Entries couldn’t be loaded.</p>
                            <button className="guestbook-button" type="button" onClick={() => {
                                setLoading(true);
                                setLoadError(false);
                                fetchGuestbooks();
                            }}>Try again</button>
                        </div>
                    )}
                    {!loading && !loadError && guestbooks.length === 0 && <p className="guestbook-status">Be the first to leave a message.</p>}
                    {guestbooks.map(item => (
                        <article className="guestbook-panel guestbook-entry" key={item.guest_id}>
                            <div className="guestbook-entry-heading">
                                <h3>{item.name}</h3>
                                <div className="guestbook-actions">
                                    <button
                                        className="guestbook-button"
                                        type="button"
                                        aria-expanded={editingId === item.guest_id}
                                        onClick={() => {
                                            setEditingId(editingId === item.guest_id ? null : item.guest_id);
                                            setEditContent(item.content);
                                            setEditUserPw('');
                                        }}
                                    >
                                        {editingId === item.guest_id ? 'Cancel' : 'Edit'}
                                    </button>
                                    {isAdmin && (
                                        <button className="guestbook-button guestbook-button--danger" type="button" onClick={() => handleDelete(item.guest_id)}>Delete</button>
                                    )}
                                </div>
                            </div>

                            {editingId === item.guest_id ? (
                                <form className="guestbook-form guestbook-edit" onSubmit={event => {
                                    event.preventDefault();
                                    handleUpdate(item.guest_id);
                                }}>
                                    <label>
                                        Message
                                        <textarea rows={3} value={editContent} onChange={e => setEditContent(e.target.value)} required />
                                    </label>
                                    <label>
                                        Entry password
                                        <input type="password" autoComplete="off" value={editUserPw} onChange={e => setEditUserPw(e.target.value)} required />
                                    </label>
                                    <button className="guestbook-button guestbook-button--primary" type="submit">Save changes</button>
                                </form>
                            ) : <p className="guestbook-message">{item.content}</p>}

                            {item.reply && (
                                <div className="guestbook-reply">
                                    <strong>Reply</strong>
                                    <p className="guestbook-message">{item.reply}</p>
                                </div>
                            )}
                        </article>
                    ))}
                </section>
            </main>
        </div>
    );
}
