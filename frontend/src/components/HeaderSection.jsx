import AdminHeader from './AdminHeader';

export default function HeaderSection({ onTitleClick }) {
    return (
        <>
            <header className="site-nav">
                <a className="site-brand" href="#top" onClick={onTitleClick}><span aria-hidden="true">✦</span> Terry Yoon</a>
                <nav aria-label="Main navigation">
                    <a href="#projects">Work</a>
                    <a href="#about">About</a>
                    <a href="#website">Architecture</a>
                </nav>
                <a className="button button--quiet nav-contact" href="#contact">Contact <span aria-hidden="true">↗</span></a>
            </header>
            <AdminHeader />
            <section className="hero" aria-labelledby="hero-title">
                <p className="eyebrow"><span aria-hidden="true">✧</span> Frontend Developer</p>
                <h1 id="hero-title" onClick={onTitleClick}>Terry <span>Yoon</span></h1>
                <p className="hero__summary">I build for the web and mobile with React, TypeScript, and Flutter.</p>
                <div className="actions">
                    <a className="button button--primary" href="#featured">Explore my work <span aria-hidden="true">↓</span></a>
                    <a className="button button--quiet" href="https://github.com/terryhyuk">GitHub <span aria-hidden="true">↗</span></a>
                </div>
            </section>
        </>
    );
}
