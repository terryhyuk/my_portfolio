import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Aurora from '../components/Aurora';
import ProjectLinks from '../components/ProjectLinks';
import { ProjectMedia } from '../components/PortfolioCard';

export default function PortfolioDetail() {
    const { id } = useParams();
    const [result, setResult] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        const controller = new AbortController();
        fetch('https://my-portfolio-ganv.onrender.com/portfolio/', { signal: controller.signal })
            .then(response => {
                if (!response.ok) throw new Error('Could not load the project');
                return response.json();
            })
            .then(projects => {
                if (!controller.signal.aborted) {
                    setResult({ id, project: projects.find(item => item.number === Number(id)) });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) setResult({ id, error: true });
            });
        return () => controller.abort();
    }, [id]);

    const currentResult = result && result.id === id ? result : null;
    const project = currentResult?.project;
    const skills = (project?.skill || '').split(',').map(skill => skill.trim()).filter(Boolean);

    return (
        <div className="aurora-site">
            <Aurora />
            <main className="detail-shell">
                <Link className="text-link" to="/">← Back to portfolio</Link>
                {!currentResult && <p role="status">Loading project…</p>}
                {currentResult && !project && (
                    <h1>{currentResult.error ? 'Couldn’t load this project.' : 'Project not found.'}</h1>
                )}
                {project && (
                    <article className="project-detail">
                        <header>
                            <h1>{project.title}<span>.</span></h1>
                            {skills.length > 0 && <ul className="tags" aria-label="Technologies">{skills.map((skill, index) => <li key={index}>{skill}</li>)}</ul>}
                            <ProjectLinks project={project} />
                        </header>
                        {project.image_url && <ProjectMedia project={project} detail />}
                        {project.story && <div className="glass-panel prose">{project.story}</div>}
                    </article>
                )}
            </main>
        </div>
    );
}
