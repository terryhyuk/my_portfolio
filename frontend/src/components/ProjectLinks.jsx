import { getProjectLinks, isHttpUrl, projectLinkLabels } from '../projectLinks';

export default function ProjectLinks({ project, compact = false }) {
    const links = getProjectLinks(project).filter(link =>
        Object.hasOwn(projectLinkLabels, link.type) && isHttpUrl(link.url)
    );
    if (links.length === 0) return null;

    return (
        <div className={compact ? 'actions project-card__external' : 'actions'}>
            {links.map(({ type, url }, index) => (
                <a
                    key={index}
                    className={compact ? 'text-link' : 'button button--quiet'}
                    href={url.trim()}
                    target="_blank"
                    rel="noreferrer"
                >
                    {projectLinkLabels[type]} <span aria-hidden="true">↗</span>
                </a>
            ))}
        </div>
    );
}
