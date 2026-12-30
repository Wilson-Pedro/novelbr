
import React, { useEffect, useState } from 'react';
import styles from './AuthorNovel.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Card from '../../component/cards/Card';
import Footer from '../../layout/footer/Rodape';

import { Link, useParams } from 'react-router-dom';

import 'bootstrap/dist/css/bootstrap.min.css';

import { NovelCard } from '../../interfaces/NovelInterfaces';
import { Author } from '../../interfaces/AuthorInterfaces';

import { authorService } from '../../services/authorService';

export default function AuthorNovel() {

    const [cards, setCards] = useState<NovelCard[]>([]);
    const [author, setAuthor] = useState<Author>({} as Author);

    const params = useParams();
    const username = params.username;

    useEffect(() => {

        const fetchNovelCardByUsername = async () => {
            try {
                const response = await authorService.fetchNovelCardByUsername(username || '');
                setCards(response.data);
            } catch (error) {
                console.log('Erro ao buscar obras do autor:', error);
            }
        };

        const fetchAuthorInfo = async () => {
            try {
                const response = await authorService.fetchAuthorInfoByUsername(username || '');
                setAuthor(response.data);
            } catch (error) {
                console.log('Erro ao buscar informações do autor:', error);
            }
        };

        fetchNovelCardByUsername();
        fetchAuthorInfo();

    }, [username]);

    const authorName = author.username || username || 'Autor';

    return (
        <div className={styles.container}>

            <nav className={styles.navbar}>
                <Navbar />
            </nav>

            <main className={styles.main}>

                {/* Cabeçalho do perfil */}
                <section className={styles.profileHeader}>

                    <div className={styles.profileIcon}>
                        <span>✒</span>
                    </div>

                    <div className={styles.profileInfo}>
                        <span className={styles.profileLabel}>
                            PERFIL DO AUTOR
                        </span>

                        <h1>{authorName}</h1>

                        <p>
                            Conheça as histórias e obras publicadas por este autor
                            na comunidade NovelsBR.
                        </p>

                        <div className={styles.profileStats}>
                            <div className={styles.statItem}>
                                <strong>{cards.length}</strong>
                                <span>
                                    {cards.length === 1 ? 'Obra publicada' : 'Obras publicadas'}
                                </span>
                            </div>
                        </div>
                    </div>

                </section>

                {/* Conteúdo */}
                <section className={styles.content}>

                    <div className={styles.sectionHeader}>
                        <div>
                            <span className={styles.sectionLabel}>
                                BIBLIOTECA DO AUTOR
                            </span>

                            <h2>Minhas histórias</h2>

                            <p>
                                Explore todas as obras publicadas por {authorName}.
                            </p>
                        </div>

                        <span className={styles.bookCount}>
                            📚 {cards.length} {cards.length === 1 ? 'obra' : 'obras'}
                        </span>
                    </div>

                    {cards.length === 0 ? (

                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>📖</div>

                            <h3>Nenhuma obra encontrada</h3>

                            <p>
                                {authorName} ainda não publicou nenhuma história.
                                Volte mais tarde para conferir novas publicações!
                            </p>
                        </div>

                    ) : (

                        <div className={styles.cardContainer}>
                            {cards.map((card, index) => (
                                <div className={styles.cardItem} key={card.novelId}>
                                    <Card
                                        index={index}
                                        authorId={card.authorId}
                                        novelId={card.novelId}
                                        imagePath={card.imageUri}
                                        novelName={card.novelName}
                                        author={card.username}
                                        userAuthenticate={true}
                                    />
                                </div>
                            ))}
                        </div>

                    )}

                    <div className={styles.footerActions}>
                        <Link to="/homeUser" className={styles.backButton}>
                            <span>←</span>
                            Voltar para o início
                        </Link>
                    </div>

                </section>

            </main>

            <Footer />

        </div>
    );
}
