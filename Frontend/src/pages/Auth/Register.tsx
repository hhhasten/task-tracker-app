import '../../assets/styles/glass-card.css'

function Register() {
    return (
        <div className="glass-card">
            <h1>Create an account</h1>

            <form>

                <div className="input-group">
                    <label htmlFor="email">Email</label>
                    <input type="text" id="email" placeholder="Enter your Email" />
                </div>
                <div className="input-group">
                    <label htmlFor="username">Name</label>
                    <input type="text" id="username" placeholder="Enter your Name" />
                </div>
                <div className="input-group">
                    <label htmlFor="password">Password</label>
                    <input type="password" id="password" placeholder="Enter your Password" />
                </div>
                <div className="input-group">
                    <label htmlFor="confirm-password">Confirm Password</label>
                    <input type="password" id="confirm-password" placeholder="Confirm your Password" />
                </div>

                <div className="form-actions">
                    <div className="checkbox-wrapper">
                        <input type="checkbox" id="accept-terms" />
                        <label htmlFor="accept-terms">Accept</label>
                        <a href="#">User agreement</a>
                    </div>
                </div>

                <button type="submit" className="submit-btn">Register</button>
            </form>

            <p className="swap-text">
                Already have an account? <a>Login</a>
            </p>

        </div>
    )
}

export default Register;