import '../../assets/styles/glass-card.css'

function Login() {
    return (
        <div className="glass-card">
            <h1>Login</h1>

            <form>

                <div className="input-group">
                    <label htmlFor="email">Email</label>
                    <input type="text" id="email" placeholder="Enter your Email" />
                </div>
                <div className="input-group">
                    <label htmlFor="password">Password</label>
                    <input type="password" id="password" placeholder="Enter your Password" />
                </div>

                <div className="form-actions">
                    <div className="checkbox-wrapper">
                        <input type="checkbox" id="remember" />
                        <label htmlFor="remember">Remember me</label>
                    </div>
                    <a
                        href="#"
                        className="forgot-link"
                    >Forgot Password?
                    </a>
                </div>

                <button type="submit" className="submit-btn">Submit</button>

            </form>

            <p className="swap-text">
                Don't have an account? <a>Register</a>
            </p>

        </div>
    )
}

export default Login;