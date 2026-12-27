
import React, { useEffect, useState } from 'react';
import styles from './Search.module.css';

import { FaSearch, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { NovelsFinded } from '../../interfaces/NovelInterfaces';
import { Page } from '../../interfaces/ChapterInterfaces';
import { novelService } from '../../services/novelService';

const Search: React.FC = () => {
    const [novelName, setNovelName] = useState('');
    const [novelsFinded, setNovelsFinded] = useState<NovelsFinded[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const page = 0;
    const size = 20;

    const navigate = useNavigate();

    useEffect(() => {
        let active = true;

        const search = async () => {
            const query = novelName.trim();

            if (query.length < 2) {
                setNovelsFinded([]);
                setLoading(false);
                return;
            }

            setLoading(true);

            try {
                const response = await novelService.searchNovel(
                    query,
                    page,
                    size
                );

                if (active) {
                    const pageData: Page<NovelsFinded> = response.data;

                    setNovelsFinded(pageData.content || []);
                    setSelectedIndex(-1);
                }
            } catch (error) {
                if (active) {
                    console.error('Erro ao buscar obras:', error);
                    setNovelsFinded([]);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        const delay = setTimeout(search, 300);

        return () => {
            active = false;
            clearTimeout(delay);
        };
    }, [novelName]);

    const clearSearch = () => {
        setNovelName('');
        setNovelsFinded([]);
        setSelectedIndex(-1);
        setShowSuggestions(false);
    };

    const goToNovel = (name: string) => {
        clearSearch();
        navigate(`/novel/${encodeURIComponent(name)}`);
    };

    const goToNovels = () => {
        const query = novelName.trim();

        if (!query) return;

        clearSearch();
        navigate(`/novels/${encodeURIComponent(query)}`);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();

            setShowSuggestions(true);
            setSelectedIndex(current =>
                Math.min(current + 1, novelsFinded.length - 1)
            );
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();

            setSelectedIndex(current =>
                Math.max(current - 1, 0)
            );
        }

        if (event.key === 'Enter') {
            event.preventDefault();

            if (
                showSuggestions &&
                selectedIndex >= 0 &&
                novelsFinded[selectedIndex]
            ) {
                goToNovel(novelsFinded[selectedIndex].novelName);
            } else {
                goToNovels();
            }
        }

        if (event.key === 'Escape') {
            setShowSuggestions(false);
            setSelectedIndex(-1);
        }
    };

    const hasQuery = novelName.trim().length >= 2;

    return (
        <div className={styles.searchContainer}>
            <div className={styles.searchBox}>
                <input
                    type="text"
                    value={novelName}
                    placeholder="Buscar histórias..."
                    onChange={event => {
                        setNovelName(event.target.value);
                        setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={handleKeyDown}
                    aria-label="Buscar histórias"
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions && hasQuery}
                    autoComplete="off"
                />

                {novelName && (
                    <button
                        type="button"
                        className={styles.clearButton}
                        onClick={clearSearch}
                        aria-label="Limpar pesquisa"
                    >
                        <FaTimes />
                    </button>
                )}

                <button
                    type="button"
                    className={styles.searchButton}
                    onClick={goToNovels}
                    aria-label="Pesquisar"
                >
                    <FaSearch />
                </button>
            </div>

            {showSuggestions && hasQuery && (
                <div className={styles.suggestions}>
                    {loading ? (
                        <div className={styles.suggestionMessage}>
                            Buscando histórias...
                        </div>
                    ) : novelsFinded.length > 0 ? (
                        <>
                            <div className={styles.suggestionsHeader}>
                                HISTÓRIAS ENCONTRADAS
                            </div>

                            <ul>
                                {novelsFinded.map((novel, index) => (
                                    <li
                                        key={novel.novelName}
                                        className={
                                            selectedIndex === index
                                                ? styles.selectedSuggestion
                                                : ''
                                        }
                                        onMouseDown={event => event.preventDefault()}
                                        onClick={() => goToNovel(novel.novelName)}
                                    >
                                        <span className={styles.novelIcon}>
                                            N
                                        </span>

                                        <span className={styles.novelName}>
                                            {novel.novelName}
                                        </span>

                                        <span className={styles.suggestionArrow}>
                                            →
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <button
                                type="button"
                                className={styles.viewAll}
                                onClick={goToNovels}
                            >
                                Ver todos os resultados →
                            </button>
                        </>
                    ) : (
                        <div className={styles.suggestionMessage}>
                            Nenhuma história encontrada.
                            <button
                                type="button"
                                onClick={goToNovels}
                            >
                                Pesquisar mesmo assim
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Search;
