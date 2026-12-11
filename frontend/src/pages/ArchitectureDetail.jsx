import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Aurora from '../components/Aurora';

const sections = [
    ['whyBuilt', 'Why I built this website'],
    ['whyReact', 'Why React?'],
    ['whyBackend', 'Backend and database'],
    ['databaseStorage', 'Database and storage'],
    ['adminAccess', 'Admin access'],
];

function readContent(story) {
    try {
        return JSON.parse(story || '{}') || {};
    } catch {
        return { whyBuilt: story };
    }
}

export default function ArchitectureDetail() {
    const [result, setResult] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        const controller = new AbortController();
        fetch('https://my-portfolio-ganv.onrender.com/user/about-web', { signal: controller.signal })
            .then(response => {
                if (!response.ok) throw new Error('Could not load architecture');
                return response.json();
            })
            .then(data => {
                if (!controller.signal.aborted) setResult({ data });
            })
            .catch(() => {
                if (!controller.signal.aborted) setResult({ error: true });
            });
        return () => controller.abort();
    }, []);

    const data = result?.data;
    const content = readContent(data?.about_this_web);
    const skills = (data?.skill || '').split(',').map(skill => skill.trim()).filter(Boolean);
    const diagrams = [['System architecture', data?.architecture], ['Database ERD', data?.about_this_web_img]];

    return (
        <div className="aurora-site">
            <Aurora />
            <main className="detail-shell">
                <Link className="text-link" to="/#website">← Back to portfolio</Link>
                <article className="project-detail">
                    <header>
                        <h1>Architecture &amp; ERD<span>.</span></h1>
                        {skills.length > 0 && <ul className="tags" aria-label="Technologies">{skills.map((skill, index) => <li key={index}>{skill}</li>)}</ul>}
                    </header>
                    {!result && <p role="status">Loading architecture…</p>}
                    {result?.error && <p role="status">Architecture couldn’t be loaded.</p>}
                    {data && (
                        <>
                            <div className="architecture-grid">
                                {diagrams.map(([label, url]) => (
                                    <figure key={label} className="glass-panel">
                                        <figcaption><h2>{label}</h2></figcaption>
                                        {url ? (
                                            <a href={url} target="_blank" rel="noreferrer" aria-label={`Open ${label} in a new tab`}>
                                                <img src={url} alt={`Portfolio ${label} diagram`} />
                                                <span className="text-link">Open full size <span aria-hidden="true">↗</span></span>
                                            </a>
                                        ) : <p>No image uploaded.</p>}
                                    </figure>
                                ))}
                            </div>
                            {sections.some(([key]) => content[key]) && (
                                <div className="glass-panel architecture-content">
                                    {sections.filter(([key]) => content[key]).map(([key, title]) => (
                                        <section key={key}><h2>{title}</h2><p className="prose">{content[key]}</p></section>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </article>
            </main>
        </div>
    );
}
