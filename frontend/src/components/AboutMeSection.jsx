export default function AboutMeSection({
    aboutMeText, editAboutMeText, setEditAboutMeText, isEditingAboutMe,
    setIsEditingAboutMe, isAdmin, onSave
}) {
    return (
        <section className="portfolio-section" id="about" aria-labelledby="about-title">
            <div className="section-heading">
                <h2 id="about-title">About Me<span>.</span></h2>
                {isAdmin && !isEditingAboutMe && (
                    <button className="button button--quiet" onClick={() => {
                        setEditAboutMeText(aboutMeText);
                        setIsEditingAboutMe(true);
                    }}>Edit About Me</button>
                )}
            </div>
            <div className="glass-panel about-panel">
                {isEditingAboutMe ? (
                    <form className="editor-form" onSubmit={event => { event.preventDefault(); onSave(); }}>
                        <label>About Me <textarea value={editAboutMeText} onChange={event => setEditAboutMeText(event.target.value)} rows={5} /></label>
                        <div className="actions">
                            <button type="submit" className="button button--primary">Save</button>
                            <button type="button" className="button button--quiet" onClick={() => setIsEditingAboutMe(false)}>Cancel</button>
                        </div>
                    </form>
                ) : (
                    <p className="prose">{aboutMeText || 'I’m Terry Yoon, a frontend developer working across web and mobile.'}</p>
                )}
                <div>
                    <h3>Primary technologies</h3>
                    <ul className="tags"><li>React</li><li>TypeScript</li><li>Flutter</li></ul>
                </div>
            </div>
        </section>
    );
}
