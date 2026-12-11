import { useState, useEffect, useRef } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';
import { getProjectLinks, isHttpUrl, projectLinkLabels } from '../projectLinks';

export default function PortfolioModal({ onClose, onSuccess, editData }) {
    const isEditMode = !!editData;

    const [title, setTitle] = useState(editData?.title || '');
    const [story, setStory] = useState(editData?.story || '');
    const [links, setLinks] = useState(() => getProjectLinks(editData));
    const [linkError, setLinkError] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [skillsArray, setSkillsArray] = useState(() => (editData?.skill || '').split(',').map(skill => skill.trim()).filter(Boolean));
    const [imageFile, setImageFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const dialog = useRef(null);

    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        return () => element.close();
    }, []);

    const handleAddSkill = () => {
        if (!skillInput.trim()) return;
        const trimmed = skillInput.trim();
        if (!skillsArray.includes(trimmed)) {
            setSkillsArray([...skillsArray, trimmed]);
        }
        setSkillInput('');
    };

    const handleRemoveSkill = (indexToRemove) => {
        setSkillsArray(skillsArray.filter((_, idx) => idx !== indexToRemove));
    };

    function updateLink(index, field, value) {
        setLinks(current => current.map((link, position) => position === index ? { ...link, [field]: value } : link));
        setLinkError('');
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const projectLinks = links.map(link => ({ type: link.type, url: link.url.trim() }));
        if (projectLinks.some(link => !isHttpUrl(link.url))) {
            setLinkError('Enter a valid URL starting with https:// or http:// for each project link.');
            return;
        }
        if (projectLinks.some(link => (link.type === 'ios' || link.type === 'android') && link.url.length > 255)) {
            setLinkError('App Store and Google Play URLs must be 255 characters or fewer.');
            return;
        }
        setLinkError('');
        setUploading(true);

        try {
            let imageUrl = editData ? editData.image_url : '';
            const token = localStorage.getItem('access_token');

            if (imageFile) {
                const uniqueFileName = `${Date.now()}_${imageFile.name}`;
                const storageRef = ref(storage, `portfolio_icons/${uniqueFileName}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const combinedSkillString = skillsArray.join(', ');

            const url = isEditMode
                ? `https://my-portfolio-ganv.onrender.com/portfolio/${editData.number}`
                : 'https://my-portfolio-ganv.onrender.com/portfolio/';

            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    story,
                    project_links: projectLinks,
                    skill: combinedSkillString,
                    image_url: imageUrl
                })
            });

            if (!response.ok) {
                throw new Error('Failed to save portfolio');
            }

            alert(isEditMode ? 'Portfolio successfully updated!' : 'Portfolio successfully created!');
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error saving portfolio:', error);
            alert('An error occurred while saving.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <dialog className="portfolio-dialog glass-panel" ref={dialog} aria-labelledby="project-editor-title" onCancel={event => {
            event.preventDefault();
            if (!uploading) onClose();
        }}>
            <h2 id="project-editor-title">{isEditMode ? 'Edit project' : 'New project'}</h2>
            <form className="editor-form" onSubmit={handleSubmit}>
                <label>Title<input value={title} onChange={event => setTitle(event.target.value)} required /></label>
                <div>
                    <label htmlFor="project-skill">Technologies</label>
                    <div className="actions">
                        <input
                            id="project-skill"
                            value={skillInput}
                            onChange={event => setSkillInput(event.target.value)}
                            onKeyDown={event => {
                                if (event.key === 'Enter') { event.preventDefault(); handleAddSkill(); }
                            }}
                            placeholder="e.g. Flutter"
                        />
                        <button type="button" className="button button--quiet" onClick={handleAddSkill}>Add</button>
                    </div>
                    {skillsArray.length > 0 && <ul className="tags">{skillsArray.map((skill, index) => (
                        <li key={index}>{skill} <button type="button" className="remove-tag" aria-label={`Remove ${skill}`} onClick={() => handleRemoveSkill(index)}>×</button></li>
                    ))}</ul>}
                </div>
                <label>Story<textarea value={story} onChange={event => setStory(event.target.value)} rows={4} /></label>
                <fieldset className="project-link-editor" disabled={uploading}>
                    <legend>Project links</legend>
                    {links.map((link, index) => (
                        <div className="project-link-editor__row" key={index}>
                            <label>Link type
                                <select value={link.type} onChange={event => updateLink(index, 'type', event.target.value)}>
                                    {Object.entries(projectLinkLabels).map(([type, label]) => <option key={type} value={type}>{label}</option>)}
                                </select>
                            </label>
                            <label>URL
                                <input type="url" placeholder="https://…" value={link.url} onChange={event => updateLink(index, 'url', event.target.value)} required />
                            </label>
                            <button type="button" className="button button--danger" aria-label={`Remove link ${index + 1}`} onClick={() => {
                                setLinks(current => current.filter((_, position) => position !== index));
                                setLinkError('');
                            }}>Remove</button>
                        </div>
                    ))}
                    <button type="button" className="button button--quiet" onClick={() => setLinks(current => [...current, { type: 'live', url: '' }])}>Add link</button>
                    {linkError && <p role="alert">{linkError}</p>}
                </fieldset>
                <label>Project image<input type="file" accept="image/*" onChange={event => setImageFile(event.target.files[0] ?? null)} /></label>
                {editData?.image_url && !imageFile && <small>Leave the file empty to keep the current image.</small>}
                <div className="actions">
                    <button type="submit" className="button button--primary" disabled={uploading}>{uploading ? 'Saving…' : 'Save project'}</button>
                    <button type="button" className="button button--quiet" onClick={onClose} disabled={uploading}>Cancel</button>
                </div>
            </form>
        </dialog>
    );
}
