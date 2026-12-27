
import React, { useState, useEffect } from 'react';
import styles from './Novel.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Footer from '../../layout/footer/Rodape';
import Comments from '../../component/Comments/Comments';
import NovelConfig from '../../component/NovelConfig/NovelConfig';
import Pagination from '../../component/Pagination/Pagination';

import { Tabs, Tab } from 'react-bootstrap';
import { useParams, useLocation, useNavigate } from 'react-router-dom';

import { BackendCommentsI } from '../../interfaces/CommentInterfaces';
import { NovelInfo } from '../../interfaces/NovelInterfaces';
import { ChapterTiles, Page } from '../../interfaces/ChapterInterfaces';

import { chapterService } from '../../services/chapterService';
import { commentService } from '../../services/commentService';
import { novelService } from '../../services/novelService';
import { genreService } from '../../services/genreService';

interface Genre {
    id: number;
    genre: string;
    genreType: string;
}

const IMG_PATH = process.env.REACT_APP_IMG_PATH;

const Novel: React.FC = () => {

    const params = useParams();
    const novelName = params.novelName || '';

    const location = useLocation();
    const { isAuth } = location.state || {};
    const userAuth = { isAuth };

    const navigate = useNavigate();

    const token = localStorage.getItem('token');

    const [novelInfo, setNovelInfo] = useState<NovelInfo>({} as NovelInfo);
    const [genrers, setGenrers] = useState<Genre[]>([]);
    const [chapterTiles, setChapterTitles] = useState<ChapterTiles[]>([]);
    const [backendComments, setBackendComments] = useState<BackendCommentsI[]>([]);

    const [novelId, setNovelId] = useState<number>(0);
    const [authorId, setAuthorId] = useState<number>(0);

    const [commentByCode, setCommentByCode] = useState<number>(1);
    const [novelStatusId, setNovelStatusId] = useState<number>(1);

    const [page, setPage] = useState<number>(0);
    const [pageSeacrh, setPageSeacrh] = useState<number>(0);
    const [totalPages, setTolalPages] = useState<number>(0);

    const [imageUri, setImageUri] = useState('');
    const [selectFile, setSelectFile] = useState<any>(null);

    const [showModalConfig, setShowModalConfig] = useState<boolean>(false);
    const [showModalImage, setShowModalImage] = useState<boolean>(false);
    const [showModalNovelStatus, setShowModalNovelStatus] = useState<boolean>(false);

    // Alterar status da obra
    const changeNovelStatusSubmit = async () => {
        try {
            await novelService.changeNovelStatus({
                novelId,
                novelStatusId
            });

            handleCloseConfig();
        } catch (error) {
            console.log(error);
        }
    };

    // Alterar capa da obra
    const chageNovelImageUri = async (e: any) => {
        e.preventDefault();

        const formData = new FormData();

        formData.append('file', selectFile);
        formData.append('novelId', novelId.toString());
        formData.append('imageUri', imageUri);

        try {
            await novelService.chageNovelImageUri(formData);
            goToNovel();
            handleCloseImage();
        } catch (error) {
            console.log(error);
        }
    };

    // Buscar ID da obra
    useEffect(() => {

        setNovelInfo({} as NovelInfo);
        setGenrers([]);
        setBackendComments([]);
        setChapterTitles([]);
        setNovelId(0);

        const fetchNovelName = async () => {
            try {
                const response = await novelService.fetchNovelByNovelName(novelName);
                setNovelId(response.data.id);
            } catch (error) {
                console.log(error);
            }
        };

        if (novelName) {
            fetchNovelName();
        }

    }, [novelName]);

    // Buscar informações da obra
    useEffect(() => {

        if (!novelId) return;

        const userId = parseInt(localStorage.getItem('userId') || '');
        setAuthorId(userId);

        const fetchData = async () => {

            try {

                const [infoRes, gendersRes, commentsRes, chapterPagesRes] =
                    await Promise.allSettled([
                        novelService.fetchNovelInfoByNovelId(novelId),
                        genreService.searchGendersByNovelId(novelId),
                        commentService.fetchCommentsByNovel(novelId),
                        chapterService.fetchChapterTitles(novelId, page)
                    ]);

                if (infoRes.status === 'fulfilled') {
                    setNovelInfo(infoRes.value.data);
                }

                if (gendersRes.status === 'fulfilled') {
                    setGenrers(gendersRes.value.data);
                }

                if (commentsRes.status === 'fulfilled') {
                    setBackendComments(commentsRes.value.data);
                }

                if (chapterPagesRes.status === 'fulfilled') {
                    const pageData: Page<ChapterTiles> = chapterPagesRes.value.data;

                    setChapterTitles(pageData.content);
                    setTolalPages(pageData.totalPages);
                }

            } catch (error) {
                console.log(error);
            }

        };

        fetchData();

    }, [novelId, page, imageUri]);

    // Comentários
    const postComment = async (bodyText: string, parentId: number) => {
        try {

            const response = await commentService.create({
                authorId,
                commentByCode,
                entityId: novelId,
                parentId: parentId ? parentId : null,
                bodyText
            });

            onAddComment(response.data);

        } catch (error) {
            console.log('Erro ao adicionar comentário', error);
        }
    };

    const updateComment = async (bodyText: string, commentId: number) => {
        try {

            const response = await commentService.updateComment(bodyText, commentId);

            handleUpdateComment(response.data, commentId);

        } catch (error) {
            console.log(error);
        }
    };

    const deleteComment = (commentId: number) => {

        if (window.confirm('Delete this comment?')) {
            commentService.deleteComment(commentId);
            handleDeleteComment(commentId);
        }

    };

    const onAddComment = (comment: BackendCommentsI) => {
        setBackendComments(current => [comment, ...current]);
    };

    const handleUpdateComment = (comment: BackendCommentsI, commentId: number) => {
        handleDeleteComment(commentId);
        onAddComment(comment);
    };

    const handleDeleteComment = (commentId: number) => {
        setBackendComments(current => current.filter(c => c.id !== commentId));
    };

    // Navegação
    function goToChapter(chapterNumber: number) {
        navigate(`/novel/${novelName}/chapter/${chapterNumber}`, {
            state: userAuth
        });
    }

    function goToNovel() {
        navigate(`/novel/${novelName}`);
    }

    function goToAuthorNovels(username: string) {
        navigate(`/author/${username}/novels`);
    }

    function pageSearchValid(pag: number, max: number) {
        if (pag >= 0 && pag <= max) {
            setPage(pag);
        } else {
            setPage(page);
        }
    }

    // Modais
    const handleCloseConfig = () => setShowModalConfig(false);
    const handleShowConfig = () => setShowModalConfig(true);

    const handleCloseImage = () => setShowModalImage(false);

    const handleShowImage = () => {
        setShowModalConfig(false);
        setShowModalImage(true);
    };

    const handleCloseNovelStatus = () => setShowModalNovelStatus(false);

    const handleShowNovelStatus = () => {
        setShowModalConfig(false);
        setShowModalNovelStatus(true);
    };

    const handleFileChange = async (e: any) => {
        if (e.target.files[0] != null) {
            setSelectFile(e.target.files[0]);
            setImageUri(e.target.files[0].name);
        }
    };

    const isAuthor = Boolean(token) && authorId === novelInfo.authorId;

    const coverImage = novelInfo.imageUri
        ? `${IMG_PATH}/${novelInfo.imageUri}`
        : undefined;

    return (

        <div className={styles.container}>

            <nav className={styles.navbar}>
                <Navbar />
            </nav>

            <main className={styles.main}>

                {/* Apresentação da obra */}
                <section className={styles.novelHeader}>

                    <div className={styles.coverContainer}>
                        <img
                            src={coverImage}
                            alt={`Capa de ${novelInfo.novelName || 'obra literária'}`}
                            className={styles.coverImage}
                        />
                    </div>

                    <div className={styles.novelInfo}>

                        <span className={styles.sectionLabel}>
                            OBRA LITERÁRIA
                        </span>

                        <h1>
                            {novelInfo.novelName || 'Carregando...'}
                        </h1>

                        <div className={styles.authorInfo}>
                            <span>Escrito por </span>

                            {novelInfo.username ? (
                                <button
                                    className={styles.authorLink}
                                    onClick={() => goToAuthorNovels(novelInfo.username)}
                                >
                                    {novelInfo.username}
                                </button>
                            ) : (
                                <span>---</span>
                            )}
                        </div>

                        <div className={styles.novelDetails}>

                            <div className={styles.detailItem}>
                                <span>Gêneros</span>
                                <strong>
                                    {genrers.length > 0
                                        ? genrers.map(g => g.genreType).join(', ')
                                        : 'Não informado'}
                                </strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Ano de publicação</span>
                                <strong>{novelInfo.year || '---'}</strong>
                            </div>

                            <div className={styles.detailItem}>
                                <span>Status</span>
                                <strong>{novelInfo.novelStatus || '---'}</strong>
                            </div>

                        </div>

                        {isAuthor && (
                            <button
                                onClick={handleShowConfig}
                                className={styles.configButton}
                            >
                                ⚙ Configurações da obra
                            </button>
                        )}

                    </div>

                </section>

                {/* Sinopse */}
                <section className={styles.synopsisSection}>

                    <div className={styles.sectionHeading}>
                        <span>📖</span>
                        <h2>Sinopse</h2>
                    </div>

                    <p className={styles.synopsis}>
                        {novelInfo.synopsis || 'Esta obra ainda não possui uma sinopse.'}
                    </p>

                </section>

                {/* Configurações */}
                <NovelConfig
                    chageNovelImage={chageNovelImageUri}
                    changeNovelStatusSubmit={changeNovelStatusSubmit}
                    handleFileChange={handleFileChange}
                    setNovelStatusId={setNovelStatusId}
                    novelName={novelName}
                    handleCloseConfig={handleCloseConfig}
                    handleCloseImage={handleCloseImage}
                    handleShowImage={handleShowImage}
                    handleCloseNovelStatus={handleCloseNovelStatus}
                    handleShowNovelStatus={handleShowNovelStatus}
                    showModalConfig={showModalConfig}
                    showModalNovelStatus={showModalNovelStatus}
                    showModalImage={showModalImage}
                />

                {/* Capítulos e comentários */}
                <section className={styles.interactionSection}>

                    <Tabs
                        defaultActiveKey="secao1"
                        id="novel-tabs"
                        className={styles.novelTabs}
                    >

                        <Tab eventKey="secao1" title="Capítulos">

                            <div className={styles.chaptersContent}>

                                <div className={styles.sectionHeading}>
                                    <span>📚</span>
                                    <h2>Capítulos</h2>
                                </div>

                                {chapterTiles.length === 0 ? (

                                    <div className={styles.emptyState}>
                                        <span>📖</span>
                                        <h3>Nenhum capítulo disponível</h3>
                                        <p>
                                            Esta obra ainda não possui capítulos publicados.
                                        </p>
                                    </div>

                                ) : (

                                    <>
                                        <ul className={styles.chapterList}>

                                            {chapterTiles.map((data, index) => (

                                                <li key={index}>

                                                    <span className={styles.chapterNumber}>
                                                        {data.chapterNumber}º
                                                    </span>

                                                    <button
                                                        className={styles.chapterLink}
                                                        onClick={() => goToChapter(data.chapterNumber)}
                                                    >
                                                        {data.title}
                                                    </button>

                                                    <span className={styles.chapterArrow}>
                                                        →
                                                    </span>

                                                </li>

                                            ))}

                                        </ul>

                                        <Pagination
                                            page={page}
                                            totalPages={totalPages}
                                            setPage={setPage}
                                            pageSeacrh={pageSeacrh}
                                            setPageSeacrh={setPageSeacrh}
                                            pageSearchValid={pageSearchValid}
                                        />
                                    </>

                                )}

                            </div>

                        </Tab>

                        <Tab eventKey="secao2" title="Comentários">

                            <div className={styles.commentsContent}>

                                <Comments
                                    currentUserId={authorId}
                                    comments={backendComments}
                                    postComment={postComment}
                                    putComment={updateComment}
                                    deleteComment={deleteComment}
                                    token={token}
                                />

                            </div>

                        </Tab>

                    </Tabs>

                </section>

            </main>

            <Footer />

        </div>

    );

};

export default Novel;
