import AuthLayout from './layouts/AuthLayout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

function App() {
    return (
        <AuthLayout>
            <Login />
            <Register />
        </AuthLayout>
    );
}

export default App;