
import React, { useEffect, useState } from 'react';
import styles from './Navbar.module.css';

import Search from '../../component/search/Search';

import 'bootstrap/dist/css/bootstrap.min.css';
import Dropdown from 'react-bootstrap/Dropdown';

import { useNavigate } from 'react-router-dom';
import { authorService } from '../../services/authorService';

const Navbar: React.FC = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState<string>('');
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(
        Boolean(localStorage.getItem('token'))
    );

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userId = Number(localStorage.getItem('userId'));

        setIsLoggedIn(Boolean(token));

        if (!token || !Number.isInteger(userId) || userId <= 0) {
            setUsername('');
            return;
        }

        let active = true;

        const fetchAuthorInfo = async () => {
            try {
                const response = await authorService.fetchAuthorInfoById(userId);

                if (active) {
                    setUsername(response.data.username);
                }
            } catch (error) {
                console.error('Erro ao buscar informações do autor:', error);
            }
        };

        fetchAuthorInfo();

        return () => {
            active = false;
        };
    }, []);

    const goToHome = () => {
        navigate(isLoggedIn ? '/homeUser' : '/');
    };

    const goToProfile = () => {
        if (username) {
            navigate(`/profile/${encodeURIComponent(username)}`);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('username');

        setIsLoggedIn(false);
        setUsername('');

        navigate('/');
    };

    return (
        <header className={styles.navbar}>
            <div className={styles.navbarContent}>
                <button
                    type="button"
                    className={styles.logo}
                    onClick={goToHome}
                    aria-label="Ir para a página inicial"
                >
                    <span className={styles.logoIcon}>N</span>
                    <span className={styles.logoText}>NOVELS BR</span>
                </button>

                <div className={styles.search}>
                    <Search />
                </div>

                <div className={styles.userMenu}>
                    {isLoggedIn ? (
                        <Dropdown align="end">
                            <Dropdown.Toggle
                                variant="warning"
                                id="user-dropdown"
                                className={styles.dropdownToggle}
                            >
                                <span className={styles.userIcon}>♙</span>
                                <span>
                                    {username || 'Minha conta'}
                                </span>
                            </Dropdown.Toggle>

                            <Dropdown.Menu className={styles.dropdownMenu}>
                                <Dropdown.Item
                                    onClick={goToHome}
                                    className={styles.dropdownItem}
                                >
                                    <span>⌂</span> Início
                                </Dropdown.Item>

                                <Dropdown.Item
                                    onClick={goToProfile}
                                    disabled={!username}
                                    className={styles.dropdownItem}
                                >
                                    <span>♙</span> Meu perfil
                                </Dropdown.Item>

                                <Dropdown.Divider />

                                <Dropdown.Item
                                    onClick={logout}
                                    className={`${styles.dropdownItem} ${styles.logoutItem}`}
                                >
                                    <span>↪</span> Sair
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    ) : (
                        <Dropdown align="end">
                            <Dropdown.Toggle
                                variant="warning"
                                id="guest-dropdown"
                                className={styles.dropdownToggle}
                            >
                                Mais
                            </Dropdown.Toggle>

                            <Dropdown.Menu className={styles.dropdownMenu}>
                                <Dropdown.Item
                                    onClick={() => navigate('/register')}
                                    className={styles.dropdownItem}
                                >
                                    Criar conta
                                </Dropdown.Item>

                                <Dropdown.Item
                                    onClick={() => navigate('/login')}
                                    className={styles.dropdownItem}
                                >
                                    Entrar
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
