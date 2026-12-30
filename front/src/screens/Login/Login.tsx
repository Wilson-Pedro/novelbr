
import React, { useState } from 'react';
import styles from './Login.module.css';

import 'bootstrap/dist/css/bootstrap.min.css';

import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

export default function Login() {

    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const navigate = useNavigate();

    function goToHome() {
        navigate('/');
    }

    const submitLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {

            const response = await authService.login({
                login: username,
                password: password
            });

            if (!response?.data?.token) {
                setError('Não foi possível realizar o login.');
                return;
            }

            const data = response.data;

            localStorage.setItem('userId', data.userId);
            localStorage.setItem('token', data.token);
            localStorage.setItem('username', data.username);

            navigate('/homeUser');

        } catch (error) {

            setError('Username ou senha inválidos.');
            console.error('Erro ao realizar login:', error);

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className={styles.container}>

            <section className={styles.formContainer}>

                {/* Identidade da plataforma */}
                <div className={styles.brandSection}>

                    <div className={styles.logo}>
                        <span>N</span>
                    </div>

                    <h1>novelsbr</h1>

                    <p>
                        Histórias que merecem ser contadas.
                    </p>

                </div>

                {/* Formulário */}
                <div className={styles.loginSection}>

                    <div className={styles.divLogin}>
                        <h2>Bem-vindo de volta!</h2>

                        <p>
                            Entre na sua conta e continue
                            explorando o universo das histórias.
                        </p>
                    </div>

                    {error && (
                        <div className={styles.errorMessage} role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={submitLogin}>

                        <div className={styles.inputContainer}>

                            <label htmlFor="username">
                                Username
                            </label>

                            <input
                                id="username"
                                type="text"
                                placeholder="Digite seu username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username"
                                required
                            />

                        </div>

                        <div className={styles.inputContainer}>

                            <label htmlFor="password">
                                Senha
                            </label>

                            <input
                                id="password"
                                type="password"
                                placeholder="Digite sua senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />

                        </div>

                        <div className={styles.buttonContainer}>

                            <button
                                type="submit"
                                className={styles.loginButton}
                                disabled={loading}
                            >
                                {loading ? 'Entrando...' : 'Entrar'}
                            </button>

                            <button
                                type="button"
                                className={styles.backButton}
                                onClick={goToHome}
                            >
                                Voltar para o início
                            </button>

                        </div>

                    </form>

                </div>

                <footer className={styles.footer}>
                    <p>novelsbr © 2026 - Compartilhe suas histórias.</p>
                </footer>

            </section>

        </main>
    );
}
