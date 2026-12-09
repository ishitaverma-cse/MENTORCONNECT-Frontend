import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, Users, GraduationCap } from 'lucide-react'
import { login } from '../services/authService'
import { useAuth } from '../context/AuthContext'

function Login() {
    const navigate = useNavigate()
    const location = useLocation()

    const { profile } = useAuth()

    const [formData, setFormData] = useState({
        email: location.state?.email || '',
        password: '',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }))
        setError('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!formData.email.trim()) {
            setError('Please enter your email address.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            setError('Please enter a valid email address.')
            return
        }

        if (!formData.password) {
            setError('Please enter your password.')
            return
        }

        setLoading(true)

        try {
            await login({
                email: formData.email.trim(),
                password: formData.password,
            })

            navigate('/', { replace: true })
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const inputClass = 'w-full rounded-lg border border-[#DCE4E1] bg-white px-4 py-3 text-sm text-[#273C40] outline-none transition placeholder:text-[#9AA6A5] focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10'

    return (
        <div className="min-h-screen h-screen overflow-hidden bg-[#F3F2EC] flex items-center justify-center p-4 sm:p-6">
            <div className="w-full max-w-5xl max-h-full overflow-hidden rounded-2xl bg-white shadow-[0_20px_70px_rgba(23,59,70,0.10)] grid md:grid-cols-[0.9fr_1.1fr]">


                {/* Brand panel */}
                <div className="hidden md:flex flex-col justify-between bg-[#173B46] p-10 lg:p-12 text-white">

                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5A36B] text-[#173B46]">
                            <Users size={23} />
                        </div>
                        <span className="text-xl font-bold tracking-[0.08em]">
                            MENTORCONNECT
                        </span>
                    </div>

                    {/* Main content */}
                    <div className="my-12">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5A36B]">
                            Welcome back
                        </p>

                        <h1 className="mt-5 max-w-md text-4xl lg:text-[42px] font-semibold leading-[1.2]">
                            Learn from experience. Grow with confidence.
                        </h1>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-[#C5D5D5]">
                            Connect with people who inspire you, share knowledge, and take the next step in your learning journey.
                        </p>

                        {/* Small visual accent */}
                        <div className="mt-9 flex items-center gap-3">
                            <div className="flex -space-x-2">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#173B46] bg-[#E5A36B] text-[#173B46]">
                                    <GraduationCap size={19} />
                                </div>
                                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#173B46] bg-[#347C80] text-white">
                                    <Users size={18} />
                                </div>
                            </div>
                            <span className="text-xs font-medium tracking-wide text-[#D5E0DF]">
                                Mentorship that moves you forward
                            </span>
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="text-xs tracking-[0.18em] text-[#E5A36B]">
                        CONNECT · LEARN · GROW
                    </p>
                </div>


                {/* Login form */}
                <div className="flex items-center px-6 py-12 sm:px-12 lg:px-16">
                    <div className="mx-auto w-full max-w-md">

                        <div className="mb-8">
                            <div className="mb-5 inline-flex rounded-xl bg-[#E8F0EC] p-3 text-[#285B58] md:hidden">
                                <Users size={24} />
                            </div>

                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#347C80]">
                                Your journey continues
                            </p>

                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#173B46]">
                                Welcome back.
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#74817F]">
                                Sign in to continue to your MENTORCONNECT account.
                            </p>
                        </div>

                        {error && (
                            <div role="alert" className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-5">

                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#34494B]">
                                    Email address
                                </label>

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#34494B]">
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        className={`${inputClass} pr-12`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#849391] hover:text-[#347C80]"
                                    >
                                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-lg bg-[#173B46] py-3.5 text-sm font-semibold text-white transition hover:bg-[#245461] focus:outline-none focus:ring-4 focus:ring-[#347C80]/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? 'Signing in...' : 'Sign in'}
                            </button>

                        </form>

                        <p className="mt-7 text-center text-sm text-[#7C8986]">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-semibold text-[#286C70] hover:text-[#173B46]">
                                Create account
                            </Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
