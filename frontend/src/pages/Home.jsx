import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';

// Import split section components
import HeaderSection from '../components/HeaderSection';
import ProjectsSection from '../components/ProjectsSection';
import SystemStructureSection from '../components/SystemStructureSection';
import AboutMeSection from '../components/AboutMeSection';
import Aurora from '../components/Aurora';
import PortfolioModal from '../components/PortfolioModal';

export default function Home() {
    const navigate = useNavigate();
    
    // States
    const [portfolios, setPortfolios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [clickCount, setClickCount] = useState(0);
    const [projectError, setProjectError] = useState(false);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPortfolio, setEditingPortfolio] = useState(null);

    // About This Web state (Updated to object structure for JSON parsing)
    const [aboutWeb, setAboutWeb] = useState({ about_this_web: '', architecture: '', about_this_web_img: '', skill: '' });
    const [isEditingAboutWeb, setIsEditingAboutWeb] = useState(false);
    const [erdFile, setErdFile] = useState(null);
    const [archFile, setArchFile] = useState(null);
    const [editAboutData, setEditAboutData] = useState({
        whyBuilt: '',
        whyReact: '',
        whyBackend: '',
        databaseStorage: '',
        adminAccess: '',
        skill: ''
    });
    
    const [uploading, setUploading] = useState(false);

    // About Me state
    const [aboutMeText, setAboutMeText] = useState('');
    const [editAboutMeText, setEditAboutMeText] = useState('');
    const [isEditingAboutMe, setIsEditingAboutMe] = useState(false);

    const isAdmin = !!localStorage.getItem('access_token');

    const fetchProjects = useCallback(signal => {
        return fetch('https://my-portfolio-ganv.onrender.com/portfolio/', { signal })
            .then(response => {
                if (!response.ok) throw new Error('Could not load projects');
                return response.json();
            })
            .then(data => {
                if (!Array.isArray(data)) throw new Error('Unexpected project response');
                if (!signal?.aborted) {
                    setPortfolios(data);
                    setProjectError(false);
                }
            })
            .catch(error => {
                if (!signal?.aborted) {
                    console.error(error);
                    setProjectError(true);
                }
            })
            .finally(() => {
                if (!signal?.aborted) setLoading(false);
            });
    }, []);

    const resetWebsiteDraft = useCallback(data => {
        let fields;
        try {
            fields = JSON.parse(data.about_this_web || '{}');
        } catch {
            fields = { whyBuilt: data.about_this_web };
        }
        setEditAboutData({
            whyBuilt: fields?.whyBuilt || '',
            whyReact: fields?.whyReact || '',
            whyBackend: fields?.whyBackend || '',
            databaseStorage: fields?.databaseStorage || '',
            adminAccess: fields?.adminAccess || '',
            skill: data.skill || ''
        });
    }, []);

    const fetchAboutWeb = useCallback(signal => {
        return fetch('https://my-portfolio-ganv.onrender.com/user/about-web', { signal })
            .then(response => {
                if (!response.ok) throw new Error('Could not load website information');
                return response.json();
            })
            .then(data => {
                if (signal?.aborted) return;
                setAboutWeb(data);
                setAboutMeText(data.about_me || '');
                resetWebsiteDraft(data);
            })
            .catch(error => {
                if (!signal?.aborted) console.error(error);
            });
    }, [resetWebsiteDraft]);

    useEffect(() => {
        const controller = new AbortController();
        fetchProjects(controller.signal);
        fetchAboutWeb(controller.signal);
        // Counting remains active while the public counter is hidden.
        fetch('https://my-portfolio-ganv.onrender.com/visit/', {
            method: 'POST',
            signal: controller.signal
        }).catch(error => {
            if (!controller.signal.aborted) console.error('Visit tracking error:', error);
        });
        return () => controller.abort();
    }, [fetchAboutWeb, fetchProjects]);

    useEffect(() => {
        const anchor = window.location.hash.slice(1);
        if (anchor) document.getElementById(anchor)?.scrollIntoView();
        else window.scrollTo({ top: 0, behavior: 'instant' });
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (preference.matches || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(entries => {
            entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
                target.classList.add('section-entered');
                observer.unobserve(target);
            });
        }, { threshold: 0.08 });
        document.querySelectorAll('.portfolio-section').forEach(section => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    // Handle hidden admin login trigger on title click (5 times)
    const handleTitleClick = () => {
        if (isAdmin) {
            alert('Already logged in as admin.');
            return;
        }
        const nextCount = clickCount + 1;
        if (nextCount >= 5) {
            setClickCount(0);
            navigate('/admin/login');
        } else {
            setClickCount(nextCount);
        }
    };

    // Handle portfolio deletion
    const handleDeletePortfolio = async (number) => {
        if (!window.confirm(`Are you sure you want to delete portfolio #${number}?`)) return;

        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`https://my-portfolio-ganv.onrender.com/portfolio/${number}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete portfolio');
            alert('Portfolio successfully deleted.');
            fetchProjects();
        } catch (error) {
            console.error('Delete error:', error);
            alert('An error occurred while deleting.');
        }
    };

    // Helper function to upload image file to Firebase Storage
    const uploadImageFile = async (file) => {
        const uniqueFileName = `about_web_${Date.now()}_${file.name}`;
        const storageRef = ref(storage, `system_structure/${uniqueFileName}`);
        const snapshot = await uploadBytes(storageRef, file);
        return await getDownloadURL(snapshot.ref);
    };

    // Handle saving About This Web section (Stringifies the object before sending)
    const handleSaveAboutWeb = async () => {
        try {
            setUploading(true);
            const token = localStorage.getItem('access_token');
            
            let erdImgUrl = aboutWeb.about_this_web_img;
            let archImgUrl = aboutWeb.architecture;

            if (erdFile) erdImgUrl = await uploadImageFile(erdFile);
            if (archFile) archImgUrl = await uploadImageFile(archFile);

            // Stringify the data object into a JSON string for the TEXT column
            const stringifiedContent = JSON.stringify({
                whyBuilt: editAboutData.whyBuilt,
                whyReact: editAboutData.whyReact,
                whyBackend: editAboutData.whyBackend,
                databaseStorage: editAboutData.databaseStorage,
                adminAccess: editAboutData.adminAccess
            });

            const response = await fetch('https://my-portfolio-ganv.onrender.com/user/about-web', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    about_this_web_img: erdImgUrl,
                    architecture: archImgUrl,
                    about_this_web: stringifiedContent,
                    skill: editAboutData.skill
                })
            });

            if (!response.ok) throw new Error('Failed to update About This Web');
            alert('Successfully updated!');
            setIsEditingAboutWeb(false);
            setErdFile(null);
            setArchFile(null);
            fetchAboutWeb();
        } catch (error) {
            console.error('Update error:', error);
            alert('Failed to update system structure.');
        } finally {
            setUploading(false);
        }
    };

    // Handle saving About Me section
    const handleSaveAboutMe = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch('https://my-portfolio-ganv.onrender.com/user/about-me', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ about_me: editAboutMeText })
            });
            if (!res.ok) throw new Error('Failed to update');
            setAboutMeText(editAboutMeText);
            setIsEditingAboutMe(false);
            alert('About Me successfully updated!');
        } catch (err) {
            console.error(err);
            alert('Failed to update About Me.');
        }
    };

    return (
        <div className="aurora-site" id="top">
            <Aurora />
            <div className="site-shell">
                <a className="skip-link" href="#main">Skip to content</a>
                <HeaderSection onTitleClick={handleTitleClick} />
                <main id="main" tabIndex={-1}>
                    <ProjectsSection
                        portfolios={portfolios}
                        loading={loading}
                        error={projectError}
                        isAdmin={isAdmin}
                        onRetry={() => {
                            setLoading(true);
                            setProjectError(false);
                            fetchProjects();
                        }}
                        onNewPortfolio={() => { setEditingPortfolio(null); setIsModalOpen(true); }}
                        onEditPortfolio={item => { setEditingPortfolio(item); setIsModalOpen(true); }}
                        onDeletePortfolio={handleDeletePortfolio}
                    />
                    <AboutMeSection
                        aboutMeText={aboutMeText}
                        editAboutMeText={editAboutMeText}
                        setEditAboutMeText={setEditAboutMeText}
                        isEditingAboutMe={isEditingAboutMe}
                        setIsEditingAboutMe={setIsEditingAboutMe}
                        isAdmin={isAdmin}
                        onSave={handleSaveAboutMe}
                    />
                    <SystemStructureSection
                        aboutWeb={aboutWeb}
                        isEditingAboutWeb={isEditingAboutWeb}
                        setIsEditingAboutWeb={editing => {
                            resetWebsiteDraft(aboutWeb);
                            setIsEditingAboutWeb(editing);
                        }}
                        isAdmin={isAdmin}
                        setErdFile={setErdFile}
                        setArchFile={setArchFile}
                        editAboutData={editAboutData}
                        setEditAboutData={setEditAboutData}
                        uploading={uploading}
                        onSave={handleSaveAboutWeb}
                    />
                    <section className="portfolio-section contact-panel" id="contact" aria-labelledby="contact-title">
                        <h2 id="contact-title">Let’s connect<span>.</span></h2>
                        <p>Find me on GitHub to discuss frontend opportunities or collaborations.</p>
                        <a className="button button--primary" href="https://github.com/terryhyuk">GitHub profile <span aria-hidden="true">↗</span></a>
                    </section>
                </main>
                <footer className="site-footer">
                    <span>© {new Date().getFullYear()} Terry Yoon</span>
                    <Link to="/guestbook">Guestbook</Link>
                </footer>
                {isModalOpen && (
                    <PortfolioModal
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={() => fetchProjects()}
                        editData={editingPortfolio}
                    />
                )}
            </div>
        </div>
    );
}
