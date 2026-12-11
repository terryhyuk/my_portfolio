import { Link } from 'react-router-dom';

const fields = [
    ['whyBuilt', 'Why I built this website'],
    ['whyReact', 'Why React?'],
    ['whyBackend', 'Backend and database'],
    ['databaseStorage', 'Database and storage'],
    ['adminAccess', 'Admin access'],
];

export default function SystemStructureSection({
    aboutWeb, isEditingAboutWeb, setIsEditingAboutWeb, isAdmin,
    setErdFile, setArchFile, editAboutData, setEditAboutData, uploading, onSave
}) {
    function updateField(key, value) {
        setEditAboutData(previous => ({ ...previous, [key]: value }));
    }

    return (
        <section className="portfolio-section" id="website" aria-labelledby="website-title">
            <div className="section-heading">
                <h2 id="website-title">About This Website<span>.</span></h2>
                {isAdmin && !isEditingAboutWeb && <button className="button button--quiet" onClick={() => setIsEditingAboutWeb(true)}>Edit website</button>}
            </div>
            {isEditingAboutWeb ? (
                <form className="glass-panel editor-form" onSubmit={event => { event.preventDefault(); onSave(); }}>
                    <label>ERD image<input type="file" accept="image/*" onChange={event => setErdFile(event.target.files[0] ?? null)} /></label>
                    <label>Architecture image<input type="file" accept="image/*" onChange={event => setArchFile(event.target.files[0] ?? null)} /></label>
                    <label>Technologies (comma-separated)<input value={editAboutData.skill || ''} onChange={event => updateField('skill', event.target.value)} /></label>
                    {fields.map(([key, label]) => (
                        <label key={key}>{label}<textarea rows={3} value={editAboutData[key] || ''} onChange={event => updateField(key, event.target.value)} /></label>
                    ))}
                    <div className="actions">
                        <button className="button button--primary" type="submit" disabled={uploading}>{uploading ? 'Saving…' : 'Save changes'}</button>
                        <button className="button button--quiet" type="button" disabled={uploading} onClick={() => {
                            setErdFile(null);
                            setArchFile(null);
                            setIsEditingAboutWeb(false);
                        }}>Cancel</button>
                    </div>
                </form>
            ) : (
                <div className="glass-panel website-panel">
                    <div>
                        <h3>Architecture &amp; ERD</h3>
                        <p className="website-panel__summary">{editAboutData.whyBuilt || 'Explore the system architecture and database design behind this portfolio.'}</p>
                        <Link className="button button--quiet" to="/architecture">View architecture <span aria-hidden="true">↗</span></Link>
                    </div>
                    <div className="website-diagrams">
                        {[['Architecture', aboutWeb.architecture], ['ERD', aboutWeb.about_this_web_img]].filter(([, url]) => url).map(([label, url]) => (
                            <figure key={label}>
                                <img src={url} alt={`Portfolio ${label} diagram`} loading="lazy" />
                                <figcaption>{label}</figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
