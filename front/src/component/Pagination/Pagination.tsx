
import React from 'react';
import { FaSearch as FaSearchIcon } from 'react-icons/fa';
import styles from './Pagination.module.css';

interface PaginationProp {
    page: number;
    totalPages: number;
    setPage: React.Dispatch<React.SetStateAction<number>>;
    pageSeacrh: number;
    setPageSeacrh: React.Dispatch<React.SetStateAction<number>>;
    pageSearchValid: (page: number, max: number) => void;
}

const Pagination: React.FC<PaginationProp> = ({
    page,
    totalPages,
    setPage,
    pageSeacrh,
    setPageSeacrh,
    pageSearchValid,
}) => {
    const hasPages = totalPages > 0;
    const lastPage = totalPages - 1;

    const isSearchValid =
        Number.isInteger(pageSeacrh) &&
        pageSeacrh >= 1 &&
        pageSeacrh <= totalPages;

    const handlePageSearch = () => {
        if (!isSearchValid) return;

        pageSearchValid(pageSeacrh - 1, lastPage);
    };

    const handlePageInput = (value: string) => {
        if (value === '') {
            setPageSeacrh(0);
            return;
        }

        const parsedValue = Number(value);

        if (Number.isInteger(parsedValue)) {
            setPageSeacrh(parsedValue);
        }
    };

    const handleKeyDown = (
        event: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (event.key === 'Enter') {
            handlePageSearch();
        }
    };

    return (
        <nav className={styles.pagination} aria-label="Navegação de páginas">
            <div className={styles.div_btn}>
                <button
                    type="button"
                    className={styles.pageButton}
                    disabled={!hasPages || page === 0}
                    onClick={() => setPage(0)}
                    aria-label="Primeira página"
                >
                    «
                </button>

                <button
                    type="button"
                    className={styles.pageButton}
                    disabled={!hasPages || page === 0}
                    onClick={() => setPage(page - 1)}
                >
                    Anterior
                </button>

                <button
                    type="button"
                    className={styles.pageButton}
                    disabled={!hasPages || page >= lastPage}
                    onClick={() => setPage(page + 1)}
                >
                    Próxima
                </button>

                <button
                    type="button"
                    className={styles.pageButton}
                    disabled={!hasPages || page >= lastPage}
                    onClick={() => setPage(lastPage)}
                    aria-label="Última página"
                >
                    »
                </button>
            </div>

            <div className={styles.pageSearch}>
                <label htmlFor="pageSearch">Ir para a página:</label>

                <div className={styles.searchControls}>
                    <input
                        id="pageSearch"
                        type="number"
                        value={pageSeacrh || ''}
                        onChange={(event) =>
                            handlePageInput(event.target.value)
                        }
                        onKeyDown={handleKeyDown}
                        min={1}
                        max={totalPages}
                        disabled={!hasPages}
                    />

                    <button
                        type="button"
                        onClick={handlePageSearch}
                        disabled={!hasPages || !isSearchValid}
                        aria-label="Buscar página"
                    >
                        <FaSearchIcon />
                    </button>
                </div>
            </div>

            <p className={styles.pageInfo}>
                {hasPages
                    ? `Página ${page + 1} de ${totalPages}`
                    : 'Nenhuma página disponível'}
            </p>
        </nav>
    );
};

export default Pagination;
