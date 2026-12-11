import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectLinks from './ProjectLinks';

export function ProjectMedia({ project, detail = false }) {
    const [failedUrl, setFailedUrl] = useState(null);
    const imageUrl = project.image_url;
    return (
        <div className={`project-media${detail ? ' project-media--detail' : ''}`}>
            {imageUrl && failedUrl !== imageUrl ? (
                <img
                    src={imageUrl}
                    alt={detail ? project.title : ''}
                    loading={detail ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={() => setFailedUrl(imageUrl)}
                />
            ) : (
                <span className="project-media__fallback" aria-hidden="true">{project.title.trim().charAt(0).toUpperCase()}</span>
            )}
        </div>
    );
}

export default function PortfolioCard({ project }) {
    const skills = (project.skill || '').split(',').map(skill => skill.trim()).filter(Boolean);
    return (
        <article className="project-card">
            <ProjectMedia project={project} />
            <div className="project-card__body">
                <h3><Link className="project-card__title" to={`/portfolio/${project.number}`}>{project.title}</Link></h3>
                {project.story && <p>{project.story}</p>}
                {skills.length > 0 && <ul className="tags" aria-label="Technologies">{skills.slice(0, 4).map((skill, index) => <li key={index}>{skill}</li>)}</ul>}
                <span className="project-card__link">Project details <span aria-hidden="true">↗</span></span>
                <ProjectLinks project={project} compact />
            </div>
        </article>
    );
}
