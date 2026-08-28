import React, { useState } from 'react';
import '../auth.form.scss'
import { useNavigate, useLocation } from 'react-router'
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth';


const Login = () => {
    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = location.state?.from?.pathname || "/"

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [errorMessage, setErrorMessage] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage("")
        try {
            await handleLogin({ email, password })
            navigate(from, { replace: true })
        } catch (err) {
            setErrorMessage(err.response?.data?.message || 'Login failed. Please try again.')
        }
    }

    if (loading) {
        return (<main><h1>Loading....</h1></main>)
    }

    return (
        <main>
            <div className="form-container">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input onChange={(e) => { setEmail(e.target.value) }} type="email" name="email" id="email" placeholder='Enter your email' />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            onChange={(e) => { setPassword(e.target.value) }}
                            type="password" name="password" id="password" placeholder='Enter your password' />
                    </div>
                    {errorMessage && <p className="error">{errorMessage}</p>}
                    <button className='button primary'>Login</button>
                </form>
                <p>Don't have an account ? <Link to="/register">Register</Link></p>
            </div>
        </main>
    )
}

export default Login