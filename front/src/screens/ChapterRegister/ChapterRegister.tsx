
import React, { useEffect, useMemo, useState } from 'react';
import styles from './ChapterRegister.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Footer from '../../layout/footer/Rodape';

import 'bootstrap/dist/css/bootstrap.min.css';

import { useParams, useNavigate } from 'react-router-dom';
import { chapterService } from '../../services/chapterService';

export default function ChapterRegister() {

    const navigate = useNavigate();
    const { novelName = '' } = useParams();

    const [novelId, setNovelId] = useState<number>(0);

    const [title, setTitle] = useState('');
    const [chapterText, setChapterText] = useState('');

    const [loadingNovel, setLoadingNovel] = useState(true);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Contagem de palavras
    const wordCount = useMemo(() => {
        const text = chapterText.trim();

        if (!text) return 0;

        return text.split(/\s+/).length;
    }, [chapterText]);

    // Carregamento da obra
    useEffect(() => {

        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        let active = true;

        const fetchNovelId = async () => {

            setLoadingNovel(true);

            try {

                const responseId = await chapterService.getNovelIdByName(novelName);

                if (active) {
                    setNovelId(responseId);
                }

            } catch (error) {

                console.error('Erro ao buscar a obra:', error);

                if (active) {
                    setError('Não foi possível localizar a obra.');
                }

            } finally {

                if (active) {
                    setLoadingNovel(false);
                }

            }
        };

        fetchNovelId();

        return () => {
            active = false;
        };

    }, [novelName, navigate]);

    // Cadastro do capítulo
    const submitChapter = async (e: React.FormEvent<HTMLFormElement>) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (novelId <= 0) {
            setError('Não foi possível identificar a obra.');
            return;
        }

        if (!title.trim() || !chapterText.trim()) {
            setError('Preencha o título e o conteúdo do capítulo.');
            return;
        }

        setLoading(true);

        try {

            await chapterService.create({
                title: title.trim(),
                chapterText: chapterText.trim(),
                novelId
            });

            setSuccess('Capítulo cadastrado com sucesso!');

            setTitle('');
            setChapterText('');

        } catch (error) {

            console.error('Erro ao cadastrar capítulo:', error);

            setError('Não foi possível cadastrar o capítulo. Tente novamente.');

        } finally {

            setLoading(false);

        }
    };

    // Voltar para a obra
    function goToNovel() {
        navigate(`/novel/${novelName}`, { replace: true });
    }

    return (

        <div className={styles.container}>

            <header className={styles.navbar}>
                <Navbar />
            </header>

            <main className={styles.main}>

                {/* Cabeçalho */}
                <section className={styles.pageHeader}>

                    <span className={styles.sectionLabel}>
                        ESPAÇO DO AUTOR
                    </span>

                    <h1>Escreva seu próximo capítulo</h1>

                    <p>
                        Cada capítulo é uma nova oportunidade de
                        surpreender seus leitores.
                    </p>

                </section>

                {/* Identificação da obra */}
                <section className={styles.novelInfo}>

                    <div className={styles.novelIcon}>
                        📖
                    </div>

                    <div className={styles.novelDetails}>
                        <span>PUBLICANDO EM</span>

                        <h2>{decodeURIComponent(novelName)}</h2>
                    </div>

                    <div className={styles.novelStatus}>
                        {loadingNovel ? 'Carregando...' :
                            novelId > 0 ? 'Obra identificada' : 'Obra não encontrada'}
                    </div>

                </section>

                <form onSubmit={submitChapter} className={styles.form}>

                    {/* Título */}
                    <section className={styles.formSection}>

                        <div className={styles.sectionTitle}>
                            <span>01</span>

                            <div>
                                <h2>Identificação do capítulo</h2>
                                <p>Dê um título para esta parte da sua história.</p>
                            </div>
                        </div>

                        <div className={styles.formDiv}>

                            <label htmlFor="chapterTitle">
                                Título do capítulo
                            </label>

                            <input
                                id="chapterTitle"
                                type="text"
                                className="form-control"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Ex: O início de uma jornada..."
                                maxLength={150}
                                required
                            />

                        </div>

                    </section>

                    {/* Editor */}
                    <section className={styles.editorSection}>

                        <div className={styles.sectionTitle}>
                            <span>02</span>

                            <div>
                                <h2>Conteúdo do capítulo</h2>
                                <p>Agora é hora de dar vida à sua história.</p>
                            </div>
                        </div>

                        <div className={styles.editorContainer}>

                            <div className={styles.editorHeader}>
                                <span>EDITOR DE TEXTO</span>

                                <div className={styles.editorStats}>
                                    <span>{wordCount} palavras</span>
                                    <span>{chapterText.length} caracteres</span>
                                </div>
                            </div>

                            <textarea
                                id="chapterText"
                                className={styles.textEditor}
                                value={chapterText}
                                onChange={(e) => setChapterText(e.target.value)}
                                placeholder={`Comece a escrever seu capítulo aqui...

Deixe sua criatividade fluir e conduza seus leitores por uma nova aventura.`}
                                required
                            />

                        </div>

                        <p className={styles.editorTip}>
                            Dica: organize seus parágrafos e revise seu texto
                            antes de publicar.
                        </p>

                    </section>

                    {/* Feedback */}
                    {error && (
                        <div className={styles.errorMessage} role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className={styles.successMessage} role="status">
                            {success}
                        </div>
                    )}

                    {/* Ações */}
                    <div className={styles.divBtn}>

                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={goToNovel}
                            disabled={loading}
                        >
                            ← Voltar para a obra
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading || loadingNovel || novelId <= 0}
                        >
                            {loading ? 'Publicando...' : 'Publicar capítulo'}
                        </button>

                    </div>

                </form>

            </main>

            <Footer />

        </div>

    );

}
