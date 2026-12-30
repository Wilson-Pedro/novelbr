
import React, { useEffect, useState } from 'react';
import styles from './Profile.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Card from '../../component/cards/Card';
import Footer from '../../layout/footer/Rodape';

import { Link, Navigate, useParams, useNavigate } from 'react-router-dom';

import 'bootstrap/dist/css/bootstrap.min.css';

import { NovelCard } from '../../interfaces/NovelInterfaces';
import { Author } from '../../interfaces/AuthorInterfaces';

import { authorService } from '../../services/authorService';

export default function Profile() {

    const [cards, setCards] = useState<NovelCard[]>([]);
    const [author, setAuthor] = useState<Author>({} as Author);
    const [loading, setLoading] = useState(true);

    const { username } = useParams();
    const navigate = useNavigate();

    const token = localStorage.getItem('token');

    useEffect(() => {

        if (!token) {
            navigate('/login');
            return;
        }

        let active = true;

        const fetchProfile = async () => {

            setLoading(true);

            try {

                const [novelsResponse, authorResponse] = await Promise.all([
                    authorService.fetchNovelCardByUsername(username || ''),
                    authorService.fetchAuthorInfoByUsername(username || '')
                ]);

                if (active) {
                    setCards(novelsResponse.data);
                    setAuthor(authorResponse.data);
                }

            } catch (error) {
                console.error('Erro ao carregar perfil:', error);
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            active = false;
        };

    }, [username, navigate, token]);

    if (!token) {
        return <Navigate to="/login" />;
    }

    function goToAuthorNovels() {
        navigate(`/author/${author.username}/novels`);
    }

    return (
        <div className={styles.container}>

            <header className={styles.navbarProfile}>
                <Navbar />
            </header>

            <main className={styles.mainProfile}>

                {/* Perfil do autor */}
                <section className={styles.profileSection}>

                    <div className={styles.profileHeader}>
                        <div className={styles.avatar}>
                            <span>
                                {author.name?.charAt(0)?.toUpperCase() || '?'}
                            </span>
                        </div>

                        <div className={styles.profileInfo}>
                            <span className={styles.sectionLabel}>
                                PERFIL DO AUTOR
                            </span>

                            <h1>{author.name || 'Carregando...'}</h1>

                            <button
                                className={styles.username}
                                onClick={goToAuthorNovels}
                                type="button"
                            >
                                @{author.username}
                            </button>
                        </div>
                    </div>

                    <div className={styles.profileDetails}>

                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>
                                Nome completo
                            </span>
                            <span className={styles.detailValue}>
                                {author.name || 'Não informado'}
                            </span>
                        </div>

                        <div className={styles.detailItem}>
                            <span className={styles.detailLabel}>
                                E-mail
                            </span>
                            <span className={styles.detailValue}>
                                {author.email || 'Não informado'}
                            </span>
                        </div>

                    </div>

                </section>

                {/* Gerenciamento */}
                <section className={styles.managementSection}>

                    <div>
                        <span className={styles.sectionLabel}>
                            SEU ESPAÇO CRIATIVO
                        </span>

                        <h2>Uma nova história começa aqui.</h2>

                        <p>
                            Compartilhe suas ideias, crie personagens
                            e permita que outros leitores conheçam
                            suas histórias.
                        </p>
                    </div>

                    <Link
                        to="/novelRegister"
                        className={styles.createButton}
                    >
                        + Criar história
                    </Link>

                </section>

                {/* Obras */}
                <section className={styles.worksSection}>

                    <div className={styles.worksHeader}>
                        <div>
                            <span className={styles.sectionLabel}>
                                BIBLIOTECA DO AUTOR
                            </span>

                            <h2>Minhas obras</h2>

                            <p>
                                Todas as histórias que você publicou
                                no novelsbr.
                            </p>
                        </div>

                        <span className={styles.workCount}>
                            {cards.length} {cards.length === 1 ? 'obra' : 'obras'}
                        </span>
                    </div>

                    {loading ? (

                        <div className={styles.emptyState}>
                            <p>Carregando suas obras...</p>
                        </div>

                    ) : cards.length === 0 ? (

                        <div className={styles.emptyState}>
                            <span className={styles.emptyIcon}>📖</span>

                            <h3>Sua biblioteca está vazia.</h3>

                            <p>
                                Você ainda não publicou nenhuma história.
                                Que tal começar sua primeira aventura?
                            </p>

                            <Link
                                to="/novelRegister"
                                className={styles.emptyButton}
                            >
                                Criar minha primeira história
                            </Link>
                        </div>

                    ) : (

                        <div className={styles.cardContainer}>
                            {cards.map((card) => (
                                <Card
                                    key={card.novelId}
                                    authorId={card.authorId}
                                    novelId={card.novelId}
                                    imagePath={card.imageUri}
                                    novelName={card.novelName}
                                    author={card.username}
                                    userAuthenticate={true}
                                />
                            ))}
                        </div>

                    )}

                </section>

                <div className={styles.backSection}>
                    <Link to="/homeUser" className={styles.backButton}>
                        ← Voltar para o início
                    </Link>
                </div>

            </main>

            <Footer />

        </div>
    );
}
