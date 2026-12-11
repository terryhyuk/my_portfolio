import { useNavigate } from 'react-router-dom';

export default function AdminHeader() {
    const navigate = useNavigate();
    const isLoggedIn = !!localStorage.getItem('access_token');

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        alert('로그아웃 되었습니다.');
        navigate('/');
        window.location.reload();
    };

    if (!isLoggedIn) {
        return null;
    }

    return (
        <div className="admin-toolbar">
            <span>Admin mode</span>
            <button type="button" className="button button--quiet" onClick={handleLogout}>Log out</button>
        </div>
    );
}
