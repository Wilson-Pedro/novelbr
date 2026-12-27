
import React, { useEffect, useState } from 'react';
import styles from './Novels.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Card from '../../component/cards/Card';
import Footer from '../../layout/footer/Rodape';
import Pagination from '../../component/Pagination/Pagination';

import { useParams } from 'react-router-dom';
import { Tabs, Tab } from 'react-bootstrap';

import { NovelCard, GendersBackend } from '../../interfaces/NovelInterfaces';
import { Page } from '../../interfaces/ChapterInterfaces';

import { novelService } from '../../services/novelService';
import { genreService } from '../../services/genreService';

import 'bootstrap/dist/css/bootstrap.min.css';

type SearchTab = 'name' | 'genre';

const Novels: React.FC = () => {
    const params = useParams();
    const novelName = params.novelName || '';

    const size = 18;

    const [activeTab, setActiveTab] = useState<SearchTab>('name');

    const [novelNameSearch, setNovelNameSearch] = useState(novelName);
    const [page, setPage] = useState(0);
    const [pageSeacrh, setPageSeacrh] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [cards, setCards] = useState<NovelCard[]>([]);
    const [gendersBackend, setGendersBackend] = useState<GendersBackend[]>([]);
    const [genders, setGenders] = useState<string[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Busca os gêneros disponíveis
    useEffect(() => {
        let active = true;

        const fetchGenders = async () => {
            try {
                const response = await genreService.searchGenres();

                if (active) {
                    setGendersBackend(response.data);
                }
            } catch (error) {
                console.error('Erro ao buscar gêneros:', error);
            }
        };

        fetchGenders();

        return () => {
            active = false;
        };
    }, []);

    // Busca as obras de acordo com a aba e os filtros selecionados
    useEffect(() => {
        let active = true;

        const fetchNovels = async () => {
            setLoading(true);
            setError('');

            try {
                let response;

                if (activeTab === 'genre' && genders.length > 0) {
                    response = await novelService.fetchNovelsByGenders(
                        genders,
                        page,
                        size
                    );
                } else if (activeTab === 'name' && novelNameSearch.trim()) {
                    response = await novelService.searchNovel(
                        novelNameSearch.trim(),
                        page,
                        size
                    );
                } else {
                    response = await novelService.searchAllNovel(page, size);
                }

                if (!active) return;

                const pageData: Page<NovelCard> = response.data;

                setCards(pageData.content || []);
                setTotalPages(pageData.totalPages || 0);
            } catch (error) {
                console.error('Erro ao buscar obras:', error);

                if (active) {
                    setCards([]);
                    setTotalPages(0);
                    setError('Não foi possível carregar as histórias. Tente novamente.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchNovels();

        return () => {
            active = false;
        };
    }, [activeTab, novelNameSearch, genders, page]);

    // Pesquisa por nome
    const handleSearchChange = (value: string) => {
        setNovelNameSearch(value);
        setPage(0);
        setPageSeacrh(0);
    };

    // Seleção de gêneros
    const addGenders = (genderSelected: GendersBackend) => {
        const gender = genderSelected.genre;

        setGenders(current => {
            if (current.includes(gender)) {
                return current.filter(item => item !== gender);
            }

            return [...current, gender];
        });

        setPage(0);
        setPageSeacrh(0);
    };

    // Limpar gêneros
    const clearGenders = () => {
        setGenders([]);
        setPage(0);
        setPageSeacrh(0);
    };

    // Validação da paginação
    const pageSearchValid = (pag: number, max: number) => {
        if (pag >= 0 && pag < max) {
            setPage(pag);
        }
    };

    // Troca de aba
    const handleTabChange = (key: string | null) => {
        if (key !== 'name' && key !== 'genre') return;

        setActiveTab(key);
        setPage(0);
        setPageSeacrh(0);
    };

    return (
        <div className={styles.container}>
            <nav className={styles.navbar}>
                <Navbar />
            </nav>

            <main className={styles.main}>
                <header className={styles.pageHeader}>
                    <span className={styles.headerEyebrow}>
                        EXPLORE NOVAS HISTÓRIAS
                    </span>

                    <h1>Novels</h1>

                    <p>
                        Descubra histórias, conheça novos autores e encontre
                        sua próxima leitura.
                    </p>

                    <div className={styles.headerDecoration}>
                        <span />
                    </div>
                </header>

                <section className={styles.catalogContainer}>
                    <Tabs
                        activeKey={activeTab}
                        onSelect={handleTabChange}
                        id="novels-tabs"
                        className={styles.catalogTabs}
                    >
                        <Tab eventKey="name" title="Buscar por nome">
                            <div className={styles.tabContent}>
                                <div className={styles.searchSection}>
                                    <label htmlFor="novel-search">
                                        Nome da história
                                    </label>

                                    <div className={styles.searchBox}>
                                        <input
                                            id="novel-search"
                                            type="text"
                                            placeholder="Digite o nome de uma história..."
                                            value={novelNameSearch}
                                            onChange={event =>
                                                handleSearchChange(event.target.value)
                                            }
                                        />

                                        {novelNameSearch && (
                                            <button
                                                type="button"
                                                onClick={() => handleSearchChange('')}
                                                aria-label="Limpar pesquisa"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>

                                    <span className={styles.searchHint}>
                                        Pesquise pelo título da obra que deseja encontrar.
                                    </span>
                                </div>
                            </div>
                        </Tab>

                        <Tab eventKey="genre" title="Buscar por gêneros">
                            <div className={styles.tabContent}>
                                <div className={styles.genreHeader}>
                                    <div>
                                        <h2>Escolha seus gêneros favoritos</h2>
                                        <p>
                                            Selecione um ou mais gêneros para
                                            encontrar histórias.
                                        </p>
                                    </div>

                                    {genders.length > 0 && (
                                        <button
                                            type="button"
                                            className={styles.clearGenres}
                                            onClick={clearGenders}
                                        >
                                            Limpar seleção
                                        </button>
                                    )}
                                </div>

                                <div className={styles.divGenders}>
                                    {gendersBackend.map(gender => (
                                        <label
                                            key={gender.genre}
                                            className={`${styles.genreOption} ${
                                                genders.includes(gender.genre)
                                                    ? styles.genreSelected
                                                    : ''
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={genders.includes(gender.genre)}
                                                onChange={() => addGenders(gender)}
                                            />

                                            <span className={styles.customCheckbox}>
                                                ✓
                                            </span>

                                            <span>{gender.genreType}</span>
                                        </label>
                                    ))}
                                </div>

                                {genders.length > 0 && (
                                    <div className={styles.selectedGenres}>
                                        <span>Selecionados:</span>

                                        {genders.map(gender => (
                                            <span
                                                className={styles.selectedGenre}
                                                key={gender}
                                            >
                                                {gender}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Tab>
                    </Tabs>

                    <div className={styles.resultsHeader}>
                        <div>
                            <span className={styles.resultsEyebrow}>
                                BIBLIOTECA
                            </span>

                            <h2>
                                {activeTab === 'genre' && genders.length > 0
                                    ? 'Histórias por gênero'
                                    : novelNameSearch.trim() && activeTab === 'name'
                                        ? 'Resultados da pesquisa'
                                        : 'Todas as histórias'}
                            </h2>
                        </div>

                        {!loading && !error && (
                            <span className={styles.resultsCount}>
                                {cards.length} {cards.length === 1 ? 'obra' : 'obras'}
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className={styles.loadingContainer}>
                            <div className={styles.spinner} />
                            <p>Buscando histórias...</p>
                        </div>
                    ) : error ? (
                        <div className={styles.feedbackContainer}>
                            <span className={styles.feedbackIcon}>!</span>
                            <p>{error}</p>
                        </div>
                    ) : cards.length === 0 ? (
                        <div className={styles.emptyContainer}>
                            <span className={styles.emptyIcon}>📖</span>

                            <h3>Nenhuma história encontrada</h3>

                            <p>
                                Não encontramos obras com os filtros selecionados.
                                Experimente alterar sua pesquisa.
                            </p>

                            {activeTab === 'genre' && genders.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearGenders}
                                    className={styles.emptyButton}
                                >
                                    Limpar filtros
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className={styles.cardContainer}>
                                {cards.map(card => (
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

                            <div className={styles.paginationContainer}>
                                <Pagination
                                    page={page}
                                    totalPages={totalPages}
                                    setPage={setPage}
                                    pageSeacrh={pageSeacrh}
                                    setPageSeacrh={setPageSeacrh}
                                    pageSearchValid={pageSearchValid}
                                />
                            </div>
                        </>
                    )}
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default Novels;
