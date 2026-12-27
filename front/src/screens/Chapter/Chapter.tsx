
import React, { useEffect, useMemo, useState } from 'react';
import styles from './Chapter.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Footer from '../../layout/footer/Rodape';
import Comments from '../../component/Comments/Comments';

import { useParams, useNavigate } from 'react-router-dom';
import { Tabs, Tab } from 'react-bootstrap';
import DOMPurify from 'dompurify';

import { ChapterInfo } from '../../interfaces/ChapterInterfaces';
import { BackendCommentsI } from '../../interfaces/CommentInterfaces';

import { chapterService } from '../../services/chapterService';
import { commentService } from '../../services/commentService';

interface ChapterNavigationProps {
    chapterNumber: number;
    maxChapterNumber: number;
    onNavigate: (number: number) => void;
}

function ChapterNavigation({
    chapterNumber,
    maxChapterNumber,
    onNavigate
}: ChapterNavigationProps) {
    return (
        <div className={styles.chapterNavigation}>
            {chapterNumber > 1 ? (
                <button
                    type="button"
                    className={styles.navButton}
                    onClick={() => onNavigate(chapterNumber - 1)}
                >
                    <span>←</span> Anterior
                </button>
            ) : (
                <span />
            )}

            <span className={styles.chapterCounter}>
                Capítulo {chapterNumber} de {maxChapterNumber}
            </span>

            {chapterNumber < maxChapterNumber ? (
                <button
                    type="button"
                    className={styles.navButton}
                    onClick={() => onNavigate(chapterNumber + 1)}
                >
                    Próximo <span>→</span>
                </button>
            ) : (
                <span />
            )}
        </div>
    );
}

export default function Chapter() {
    const navigate = useNavigate();

    const { novelName = '', chapterNumber: chapterParam } = useParams();

    const chapterNumber = Number(chapterParam);

    const [chapterInfo, setChapterInfo] = useState<ChapterInfo>(
        {} as ChapterInfo
    );

    const [chapterId, setChapterId] = useState<number>(0);
    const [novelId, setNovelId] = useState<number>(0);
    const [maxChapterNumber, setMaxChapterNumber] = useState<number>(1);

    const [backendComments, setBackendComments] = useState<BackendCommentsI[]>([]);
    const [authorId, setAuthorId] = useState<number>(0);

    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const commentByCode = 2;

    const sanitizedChapterText = useMemo(() => {
        return DOMPurify.sanitize(chapterInfo.chapterText || '');
    }, [chapterInfo.chapterText]);

    // Busca as informações do capítulo
    useEffect(() => {
        let active = true;

        const fetchChapter = async () => {
            if (!novelName || !Number.isInteger(chapterNumber) || chapterNumber < 1) {
                setError('Capítulo não encontrado.');
                setLoading(false);
                return;
            }

            setLoading(true);
            setError('');
            setChapterInfo({} as ChapterInfo);
            setChapterId(0);
            setNovelId(0);
            setBackendComments([]);

            const storedUserId = Number(localStorage.getItem('userId'));
            setAuthorId(Number.isFinite(storedUserId) ? storedUserId : 0);

            try {
                const response = await chapterService.fetchChapter(
                    novelName,
                    chapterNumber
                );

                if (!active) return;

                setChapterInfo(response);
                setNovelId(response.novelId);
                setChapterId(response.chapterId);
            } catch (error) {
                console.error('Erro ao buscar capítulo:', error);

                if (active) {
                    setError('Não foi possível carregar este capítulo.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchChapter();

        return () => {
            active = false;
        };
    }, [novelName, chapterNumber]);

    // Busca o número do último capítulo da obra
    useEffect(() => {
        let active = true;

        if (!novelId) return;

        const fetchMaxChapterNumber = async () => {
            try {
                const response = await chapterService.fetchMaxChapterNumber(novelId);

                if (active) {
                    setMaxChapterNumber(response.chapterNumber || 1);
                }
            } catch (error) {
                console.error('Erro ao buscar o último capítulo:', error);
            }
        };

        fetchMaxChapterNumber();

        return () => {
            active = false;
        };
    }, [novelId]);

    // Busca os comentários do capítulo
    useEffect(() => {
        let active = true;

        if (!chapterId) return;

        const fetchComments = async () => {
            try {
                const response = await commentService.fetchCommentsByChapter(chapterId);

                if (active) {
                    setBackendComments(response.data);
                }
            } catch (error) {
                console.error('Erro ao buscar comentários:', error);
            }
        };

        fetchComments();

        return () => {
            active = false;
        };
    }, [chapterId]);

    // Navegação entre capítulos
    const goToChapter = (number: number) => {
        navigate(`/novel/${encodeURIComponent(novelName)}/chapter/${number}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const goToNovel = () => {
        navigate(`/novel/${encodeURIComponent(novelName)}`);
    };

    // Adicionar comentário
    const postComment = async (bodyText: string, parentId: number) => {
        try {
            const response = await commentService.create({
                authorId,
                commentByCode,
                entityId: chapterId,
                parentId: parentId || null,
                bodyText
            });

            setBackendComments(current => [response.data, ...current]);
        } catch (error) {
            console.error('Erro ao adicionar comentário:', error);
            throw error;
        }
    };

    // Atualizar comentário
    const updateComment = async (bodyText: string, commentId: number) => {
        try {
            const response = await commentService.updateComment(
                bodyText,
                commentId
            );

            setBackendComments(current =>
                current.map(comment =>
                    comment.id === commentId ? response.data : comment
                )
            );
        } catch (error) {
            console.error('Erro ao atualizar comentário:', error);
            throw error;
        }
    };

    // Excluir comentário
    const deleteComment = async (commentId: number) => {
        const confirmed = window.confirm('Deseja realmente excluir este comentário?');

        if (!confirmed) return;

        try {
            await commentService.deleteComment(commentId);

            setBackendComments(current =>
                current.filter(comment => comment.id !== commentId)
            );
        } catch (error) {
            console.error('Erro ao excluir comentário:', error);
            alert('Não foi possível excluir o comentário. Tente novamente.');
        }
    };

    const navigation = (
        <ChapterNavigation
            chapterNumber={chapterNumber}
            maxChapterNumber={maxChapterNumber}
            onNavigate={goToChapter}
        />
    );

    return (
        <>
            <div className={styles.container}>
                <nav className={styles.navbar}>
                    <Navbar />
                </nav>

                <main className={styles.main}>
                    {loading ? (
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner} />
                            <p>Preparando sua leitura...</p>
                        </div>
                    ) : error ? (
                        <div className={styles.errorContainer}>
                            <span className={styles.errorIcon}>!</span>
                            <h2>Ops! Algo deu errado.</h2>
                            <p>{error}</p>

                            <button
                                type="button"
                                className={styles.backButton}
                                onClick={goToNovel}
                            >
                                Voltar para a obra
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className={styles.novelHeader}>
                                <button
                                    type="button"
                                    className={styles.backToNovel}
                                    onClick={goToNovel}
                                >
                                    ← Voltar para a obra
                                </button>

                                <p className={styles.novelLabel}>
                                    VOCÊ ESTÁ LENDO
                                </p>

                                <h1
                                    className={styles.novelTitle}
                                    onClick={goToNovel}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={event => {
                                        if (event.key === 'Enter') goToNovel();
                                    }}
                                >
                                    {chapterInfo.novelName}
                                </h1>

                                <div className={styles.decorativeLine}>
                                    <span />
                                </div>
                            </div>

                            <section className={styles.readingContainer}>
                                <header className={styles.chapterHeader}>
                                    <span className={styles.chapterLabel}>
                                        CAPÍTULO {chapterNumber}
                                    </span>

                                    <h2 className={styles.chapterTitle}>
                                        {chapterInfo.title}
                                    </h2>
                                </header>

                                {navigation}

                                <article
                                    className={styles.chapterContent}
                                    dangerouslySetInnerHTML={{
                                        __html: sanitizedChapterText
                                    }}
                                />

                                {navigation}
                            </section>
                        </>
                    )}
                </main>
            </div>

            {!loading && !error && (
                <section className={styles.commentsSection}>
                    <div className={styles.commentsContainer}>
                        <div className={styles.commentsHeader}>
                            <span className={styles.commentsEyebrow}>
                                PARTICIPE DA HISTÓRIA
                            </span>

                            <h2>Comentários</h2>

                            <p>
                                Compartilhe suas impressões sobre este capítulo
                                com outros leitores.
                            </p>
                        </div>

                        <Tabs
                            defaultActiveKey="comments"
                            id="chapter-comments"
                            className={styles.commentsTabs}
                        >
                            <Tab eventKey="comments" title="Comentários">
                                <div className={styles.commentsDiv}>
                                    <Comments
                                        currentUserId={authorId}
                                        comments={backendComments}
                                        postComment={postComment}
                                        putComment={updateComment}
                                        deleteComment={deleteComment}
                                        token={localStorage.getItem('token')}
                                    />
                                </div>
                            </Tab>
                        </Tabs>
                    </div>
                </section>
            )}

            <Footer />
        </>
    );
}
