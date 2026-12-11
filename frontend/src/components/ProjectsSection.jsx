import { Link } from 'react-router-dom';
import PortfolioCard from './PortfolioCard';

export default function ProjectsSection({
    portfolios, loading, error, isAdmin, onRetry, onNewPortfolio, onEditPortfolio, onDeletePortfolio
}) {
    return (
        <>
            <section className="portfolio-section featured" id="featured" aria-labelledby="featured-title">
                <div className="section-heading">
                    <h2 id="featured-title">Featured Projects<span>.</span></h2>
                    <a href="#projects" className="text-link">All projects <span aria-hidden="true">↗</span></a>
                </div>
                {loading && <p role="status" className="section-status">Loading projects…</p>}
                {error && (
                    <div className="section-status" role="status">
                        <p>Projects couldn’t be loaded.</p>
                        <button className="button button--quiet" onClick={onRetry}>Try again</button>
                    </div>
                )}
                {!loading && !error && portfolios.length === 0 && <p className="section-status">No projects published yet.</p>}
                <div className="project-grid">
                    {portfolios.slice(0, 3).map(project => <PortfolioCard key={project.number} project={project} />)}
                </div>
            </section>
            <section className="portfolio-section" id="projects" aria-labelledby="projects-title">
                <div className="section-heading">
                    <h2 id="projects-title">All Projects<span>.</span></h2>
                    {isAdmin && <button className="button button--quiet" onClick={onNewPortfolio}>+ New project</button>}
                </div>
                {!loading && !error && portfolios.length === 0 && <p className="section-status">No projects published yet.</p>}
                {portfolios.length > 0 && (
                    <ul className="project-list">
                        {portfolios.map(project => (
                            <li key={project.number}>
                                <Link to={`/portfolio/${project.number}`}>
                                    <strong>{project.title}</strong>
                                    <span className="project-list__skills">{project.skill}</span>
                                    <span aria-hidden="true">↗</span>
                                </Link>
                                {isAdmin && (
                                    <div className="actions project-list__admin">
                                        <button className="button button--quiet" onClick={() => onEditPortfolio(project)} aria-label={`Edit ${project.title}`}>Edit</button>
                                        <button className="button button--danger" onClick={() => onDeletePortfolio(project.number)} aria-label={`Delete ${project.title}`}>Delete</button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}
