
import React from 'react';
import styles from './NovelConfig.module.css';

import 'bootstrap/dist/css/bootstrap.min.css';

import { useNavigate } from 'react-router-dom';

import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import { NovelConfigProp } from '../../interfaces/NovelInterfaces';

const NovelConfig: React.FC<NovelConfigProp> = ({
    chageNovelImage,
    changeNovelStatusSubmit,
    handleFileChange,
    setNovelStatusId,
    novelName,
    handleCloseConfig,
    handleCloseImage,
    handleShowImage,
    handleCloseNovelStatus,
    handleShowNovelStatus,
    showModalConfig,
    showModalNovelStatus,
    showModalImage,
}) => {

    const navigate = useNavigate();

    const changeNovelStatus = (statusId: number) => {
        setNovelStatusId(statusId);
        changeNovelStatusSubmit();
    };

    function goToChapterRegister() {
        handleCloseConfig();
        navigate(`/chapterRegister/${novelName}`);
    }

    return (
        <>

            {/* Modal principal */}
            <Modal
                show={showModalConfig}
                onHide={handleCloseConfig}
                centered
                backdrop="static"
            >
                <Modal.Header closeButton className={styles.modalHeader}>
                    <Modal.Title>
                        ⚙ Configurações da obra
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className={styles.modalBody}>

                    <p className={styles.modalDescription}>
                        Gerencie sua obra e mantenha suas informações atualizadas.
                    </p>

                    <div className={styles.configOptions}>

                        <button
                            type="button"
                            onClick={goToChapterRegister}
                            className={styles.configOption}
                        >
                            <span className={styles.optionIcon}>📖</span>

                            <div>
                                <strong>Cadastrar capítulo</strong>
                                <small>Adicione novos capítulos à sua história.</small>
                            </div>

                            <span className={styles.optionArrow}>→</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleShowNovelStatus}
                            className={styles.configOption}
                        >
                            <span className={styles.optionIcon}>📌</span>

                            <div>
                                <strong>Alterar status</strong>
                                <small>Atualize o andamento da sua obra.</small>
                            </div>

                            <span className={styles.optionArrow}>→</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleShowImage}
                            className={styles.configOption}
                        >
                            <span className={styles.optionIcon}>🖼</span>

                            <div>
                                <strong>Alterar capa</strong>
                                <small>Escolha uma nova imagem para sua obra.</small>
                            </div>

                            <span className={styles.optionArrow}>→</span>
                        </button>

                    </div>

                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseConfig}>
                        Fechar
                    </Button>
                </Modal.Footer>
            </Modal>


            {/* Modal de status */}
            <Modal
                show={showModalNovelStatus}
                onHide={handleCloseNovelStatus}
                centered
            >
                <Modal.Header closeButton className={styles.modalHeader}>
                    <Modal.Title>
                        Alterar status da obra
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className={styles.modalBody}>

                    <p className={styles.modalDescription}>
                        Selecione o status atual da sua história.
                    </p>

                    <form onSubmit={changeNovelStatusSubmit} className={styles.statusOptions}>

                        <button
                            className={styles.statusButton}
                            onClick={() => changeNovelStatus(1)}
                        >
                            <span>✍️</span>
                            <strong>Em andamento</strong>
                        </button>

                        <button
                            className={styles.statusButton}
                            onClick={() => changeNovelStatus(2)}
                        >
                            <span>🏆</span>
                            <strong>Finalizado</strong>
                        </button>

                        <button
                            className={styles.statusButton}
                            onClick={() => changeNovelStatus(3)}
                        >
                            <span>⏸️</span>
                            <strong>Em hiato</strong>
                        </button>

                    </form>

                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseNovelStatus}>
                        Fechar
                    </Button>
                </Modal.Footer>
            </Modal>


            {/* Modal de alteração da capa */}
            <Modal
                show={showModalImage}
                onHide={handleCloseImage}
                centered
            >
                <Modal.Header closeButton className={styles.modalHeader}>
                    <Modal.Title>
                        Alterar capa da obra
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className={styles.modalBody}>

                    <p className={styles.modalDescription}>
                        Escolha uma imagem para representar sua história.
                    </p>

                    <form onSubmit={chageNovelImage}>

                        <div className={styles.uploadContainer}>

                            <label htmlFor="novelCover">
                                Selecione a imagem da capa
                            </label>

                            <input
                                type="file"
                                className="form-control"
                                id="novelCover"
                                accept="image/*"
                                onChange={handleFileChange}
                                required
                            />

                            <small>
                                Escolha uma imagem no formato JPG, PNG ou WEBP.
                            </small>

                        </div>

                        <div className={styles.uploadActions}>
                            <Button
                                variant="secondary"
                                type="button"
                                onClick={handleCloseImage}
                            >
                                Cancelar
                            </Button>

                            <Button
                                variant="warning"
                                type="submit"
                            >
                                Enviar capa
                            </Button>
                        </div>

                    </form>

                </Modal.Body>
            </Modal>

        </>
    );
};

export default NovelConfig;
