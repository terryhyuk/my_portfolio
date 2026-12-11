export const projectLinkLabels = {
    live: 'Live Demo',
    github: 'GitHub',
    ios: 'App Store',
    android: 'Google Play',
};

export function getProjectLinks(project) {
    if (Array.isArray(project?.project_links)) return project.project_links;
    return [
        { type: 'ios', url: project?.ios_link },
        { type: 'android', url: project?.android_link },
    ].filter(link => link.url?.trim());
}

export function isHttpUrl(value) {
    try {
        const url = new URL(value);
        return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname);
    } catch {
        return false;
    }
}
