
import React, { useEffect, useState } from 'react';
import styles from './NovelRegister.module.css';

import Navbar from '../../layout/navbar/Navbar';
import Footer from '../../layout/footer/Rodape';

import { useNavigate } from 'react-router-dom';

import 'bootstrap/dist/css/bootstrap.min.css';

import { GendersBackend } from '../../interfaces/NovelInterfaces';
import { genreService } from '../../services/genreService';
import { novelService } from '../../services/novelService';
import { uploadService } from '../../services/uploadService';

export default function NovelRegister() {

    const [novelName, setNovelName] = useState('');
    const [genders, setGenders] = useState<string[]>([]);
    const [synopsis, setSynopsis] = useState('');
    const [authorId, setAuthorId] = useState<number>(0);
    const [imageUri, setImageUri] = useState('');
    const [selectFile, setSelectFile] = useState<File | null>(null);

    const [gendersBackend, setGendersBackend] = useState<GendersBackend[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [previewImage, setPreviewImage] = useState('');

    const navigate = useNavigate();

    // Verificação de autenticação e carregamento dos gêneros
    useEffect(() => {

        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');

        if (!token) {
            navigate('/login');
            return;
        }

        setAuthorId(userId ? Number(userId) : 0);

        let active = true;

        const fetchGenders = async () => {
            try {
                const response = await genreService.searchGenres();

                if (active) {
                    setGendersBackend(response.data);
                }

            } catch (error) {
                console.error('Erro ao buscar gêneros:', error);
                if (active) {
                    setError('Não foi possível carregar os gêneros.');
                }
            }
        };

        fetchGenders();

        return () => {
            active = false;
        };

    }, [navigate]);

    // Gerenciamento da prévia da imagem
    useEffect(() => {

        if (!selectFile) {
            setPreviewImage('');
            return;
        }

        const imageUrl = URL.createObjectURL(selectFile);

        setPreviewImage(imageUrl);

        return () => {
            URL.revokeObjectURL(imageUrl);
        };

    }, [selectFile]);

    // Seleção dos gêneros
    function addGenders(gender: string) {

        setGenders(previous =>
            previous.includes(gender)
                ? previous.filter(item => item !== gender)
                : [...previous, gender]
        );

    }

    // Seleção da capa
    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {

        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Selecione um arquivo de imagem válido.');
            e.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('A imagem deve possuir no máximo 5 MB.');
            e.target.value = '';
            return;
        }

        setError('');
        setSelectFile(file);
        setImageUri(file.name);

    }

    // Upload da imagem
    async function uploadImage() {

        if (!selectFile) {
            throw new Error('Nenhuma imagem selecionada.');
        }

        const formData = new FormData();

        formData.append('file', selectFile);

        await uploadService.uploadImage(formData);

    }

    // Cadastro da obra
    async function submitNovel(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (!novelName.trim() || !synopsis.trim() || genders.length === 0 || !selectFile) {
            setError('Preencha todos os campos antes de publicar sua obra.');
            return;
        }

        if (authorId <= 0) {
            setError('Não foi possível identificar o autor. Faça login novamente.');
            return;
        }

        setLoading(true);

        try {

            await novelService.registerNovel({
                novelName: novelName.trim(),
                authorId,
                genders,
                synopsis: synopsis.trim(),
                imageUri
            });

            try {

                await uploadImage();

                setSuccess('Sua obra foi cadastrada com sucesso!');

            } catch (uploadError) {

                console.error('Erro ao enviar a capa:', uploadError);

                setError(
                    'Sua obra foi cadastrada, mas ocorreu um erro ao enviar a capa.'
                );

                return;
            }

            goToProfile();

        } catch (error) {

            console.error('Erro ao cadastrar obra:', error);

            setError('Não foi possível cadastrar sua obra. Tente novamente.');

        } finally {
            setLoading(false);
        }

    }

    function goToProfile() {

        const username = localStorage.getItem('username');

        navigate(`/profile/${username}`);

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

                    <h1>Publique sua história</h1>

                    <p>
                        Toda grande história começa com uma ideia.
                        Compartilhe a sua com o mundo.
                    </p>

                </section>

                <form
                    onSubmit={submitNovel}
                    encType="multipart/form-data"
                    className={styles.form}
                >

                    {/* Informações da obra */}
                    <section className={styles.formSection}>

                        <div className={styles.sectionTitle}>
                            <span>01</span>

                            <div>
                                <h2>Informações da obra</h2>
                                <p>Apresente sua história aos leitores.</p>
                            </div>
                        </div>

                        <div className={styles.formDiv}>

                            <label htmlFor="novelName">
                                Nome da obra
                            </label>

                            <input
                                id="novelName"
                                type="text"
                                className="form-control"
                                value={novelName}
                                onChange={(e) => setNovelName(e.target.value)}
                                placeholder="Ex: A Jornada de um Herói"
                                maxLength={150}
                                required
                            />

                        </div>

                        <div className={styles.formDiv}>

                            <label>
                                Gêneros literários
                            </label>

                            <p className={styles.fieldDescription}>
                                Selecione os gêneros que melhor representam
                                sua história.
                            </p>

                            <div className={styles.divGenders}>

                                {gendersBackend.map((gender) => (

                                    <label
                                        key={gender.genreType}
                                        className={`${styles.genderOption} ${
                                            genders.includes(gender.genreType)
                                                ? styles.genderSelected
                                                : ''
                                        }`}
                                    >

                                        <input
                                            type="checkbox"
                                            value={gender.genreType}
                                            checked={genders.includes(gender.genreType)}
                                            onChange={() => addGenders(gender.genreType)}
                                        />

                                        <span>
                                            {gender.genreType}
                                        </span>

                                    </label>

                                ))}

                            </div>

                            {genders.length > 0 && (
                                <p className={styles.selectedCount}>
                                    {genders.length} gênero(s) selecionado(s)
                                </p>
                            )}

                        </div>

                        <div className={styles.formDiv}>

                            <label htmlFor="synopsis">
                                Sinopse
                            </label>

                            <textarea
                                id="synopsis"
                                className={`form-control ${styles.synopsis}`}
                                value={synopsis}
                                onChange={(e) => setSynopsis(e.target.value)}
                                placeholder="Apresente sua história, seus personagens e o universo que você criou..."
                                maxLength={2000}
                                required
                            />

                            <span className={styles.characterCount}>
                                {synopsis.length}/2000 caracteres
                            </span>

                        </div>

                    </section>

                    {/* Capa da obra */}
                    <section className={styles.formSection}>

                        <div className={styles.sectionTitle}>
                            <span>02</span>

                            <div>
                                <h2>Capa da obra</h2>
                                <p>Escolha uma imagem que represente sua história.</p>
                            </div>
                        </div>

                        <div className={styles.imageSection}>

                            <div className={styles.imagePreview}>

                                {previewImage ? (

                                    <img
                                        src={previewImage}
                                        alt="Prévia da capa da obra"
                                    />

                                ) : (

                                    <div className={styles.imagePlaceholder}>
                                        <span>📖</span>
                                        <p>Prévia da capa</p>
                                    </div>

                                )}

                            </div>

                            <div className={styles.imageUpload}>

                                <label htmlFor="coverImage">
                                    Selecionar imagem
                                </label>

                                <input
                                    id="coverImage"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    required
                                />

                                <p>
                                    Formatos de imagem aceitos pelo navegador.
                                    Tamanho máximo: 5 MB.
                                </p>

                                {selectFile && (
                                    <div className={styles.fileInfo}>
                                        <span>✓</span>
                                        {selectFile.name}
                                    </div>
                                )}

                            </div>

                        </div>

                    </section>

                    {/* Mensagens */}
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
                            onClick={goToProfile}
                            disabled={loading}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading}
                        >
                            {loading ? 'Publicando...' : 'Publicar história'}
                        </button>

                    </div>

                </form>

            </main>

            <Footer />

        </div>

    );

}
