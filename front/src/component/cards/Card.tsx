
import React from 'react';
import { useNavigate } from 'react-router-dom';

import styles from './Card.module.css';
import { CardProps } from '../../interfaces/OtherInterfaces';

const IMG_PATH = process.env.REACT_APP_IMG_PATH;

const Card: React.FC<CardProps> = ({
    imagePath,
    novelName,
    author,
    userAuthenticate,
}) => {
    const navigate = useNavigate();

    const srcPath = imagePath
        ? `${IMG_PATH}/${imagePath}`
        : undefined;

    const navigateToNovel = () => {
        navigate(`/novel/${encodeURIComponent(novelName)}`, {
            state: { isAuth: userAuthenticate },
        });
    };

    const handleKeyDown = (
        event: React.KeyboardEvent<HTMLDivElement>
    ) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            navigateToNovel();
        }
    };

    return (
        <article
            className={styles.containerCard}
            onClick={navigateToNovel}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`Abrir a história ${novelName}, escrita por ${author}`}
        >
            <div className={styles.containerImage}>
                {srcPath ? (
                    <img
                        className={styles.responsiveImage}
                        src={srcPath}
                        alt={`Capa da história ${novelName}`}
                        loading="lazy"
                    />
                ) : (
                    <div className={styles.imagePlaceholder}>
                        Capa indisponível
                    </div>
                )}
            </div>

            <div className={styles.containerInfo}>
                <h3 title={novelName}>{novelName}</h3>
                <p>Por {author}</p>
            </div>
        </article>
    );
};

export default Card;
