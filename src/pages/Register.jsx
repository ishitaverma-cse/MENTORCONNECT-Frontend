import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    Eye,
    EyeOff,
    CheckCircle2,
    AlertCircle,
    UserRound,
    GraduationCap,
    Users,
} from 'lucide-react'
import { signup } from '../services/authService'

function Register() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'student',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [errors, setErrors] = useState({})
    const [notification, setNotification] = useState(null)
    const [loading, setLoading] = useState(false)

    const validate = () => {
        const newErrors = {}

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required.'
        } else if (formData.fullName.trim().length < 2) {
            newErrors.fullName = 'Name must contain at least 2 characters.'
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email address is required.'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = 'Please enter a valid email address.'
        }

        if (!formData.password) {
            newErrors.password = 'Password is required.'
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must contain at least 6 characters.'
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password.'
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match.'
        }

        if (!['student', 'mentor'].includes(formData.role)) {
            newErrors.role = 'Please select an account type.'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))

        setErrors((prev) => ({
            ...prev,
            [name]: '',
        }))

        setNotification(null)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setNotification(null)

        if (!validate()) {
            setNotification({
                type: 'error',
                text: 'Please correct the highlighted fields.',
            })
            return
        }

        setLoading(true)

        try {
            const data = await signup({
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                password: formData.password,
                role: formData.role,
            })

            if (data.user) {
                navigate('/login', {
                    replace: true,
                    state: {
                        registered: true,
                        email: formData.email.trim(),
                    },
                })
            }
        } catch (err) {
            setNotification({
                type: 'error',
                text: err.message || 'Registration failed. Please try again.',
            })
        } finally {
            setLoading(false)
        }
    }

    const inputClass = (field) =>
        `w-full rounded-lg border bg-white px-4 py-3 text-sm text-[#273C40] outline-none transition
    placeholder:text-[#9AA6A5] focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10
    ${errors[field] ? 'border-red-400' : 'border-[#DCE4E1]'}`

    return (
        <div className="min-h-screen bg-[#F3F2EC] flex items-center justify-center p-4 sm:p-8">

            <div className="w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-[0_20px_70px_rgba(23,59,70,0.10)] grid md:grid-cols-[0.9fr_1.1fr]">


                {/* Brand panel */}
                <div className="hidden md:flex flex-col justify-between bg-[#173B46] p-10 lg:p-14 text-white relative overflow-hidden">

                    {/* Background accents */}
                    <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
                    <div className="absolute -right-12 -top-8 h-56 w-56 rounded-full border border-white/10" />
                    <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#E5A36B]/10 blur-2xl" />

                    <div className="relative z-10">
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
                        <div className="mt-24">
                            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E5A36B]">
                                Your journey starts here
                            </p>

                            <h1 className="mt-6 text-4xl lg:text-[42px] font-semibold leading-[1.2] tracking-tight">
                                Every connection begins with a conversation.
                            </h1>

                            <p className="mt-6 max-w-sm text-[15px] leading-7 text-[#C5D5D5]">
                                Join a community where learners find guidance, mentors share experience, and meaningful connections create opportunities.
                            </p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="relative z-10 border-t border-white/15 pt-6">
                        <p className="text-sm leading-6 text-[#D5E0DF]">
                            Your experience matters. Your growth starts with one connection.
                        </p>
                        <p className="mt-4 text-[10px] font-semibold tracking-[0.2em] text-[#E5A36B]">
                            CONNECT · LEARN · GROW
                        </p>
                    </div>
                </div>

                {/* Registration form */}
                <div className="px-6 py-10 sm:px-12 sm:py-12 lg:px-16">

                    <div className="mx-auto max-w-md">

                        <div className="mb-8">
                            <div className="mb-5 inline-flex rounded-xl bg-[#E8F0EC] p-3 text-[#285B58] md:hidden">
                                <Users size={24} />
                            </div>

                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#347C80]">
                                Create an account
                            </p>

                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#173B46]">
                                Let's get started.
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#74817F]">
                                Join a community built around learning, sharing, and growing together.
                            </p>
                        </div>

                        {notification && (
                            <div
                                role="alert"
                                className={`mb-6 flex items-start gap-3 rounded-lg border p-4 text-sm ${notification.type === 'success'
                                    ? 'border-green-200 bg-green-50 text-green-700'
                                    : 'border-red-200 bg-red-50 text-red-700'
                                    }`}
                            >
                                {notification.type === 'success'
                                    ? <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                                    : <AlertCircle size={19} className="mt-0.5 shrink-0" />}
                                <span>{notification.text}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-5">

                            <div>
                                <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-[#34494B]">
                                    Full name
                                </label>
                                <input
                                    id="fullName"
                                    name="fullName"
                                    type="text"
                                    autoComplete="name"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className={inputClass('fullName')}
                                />
                                {errors.fullName && (
                                    <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>
                                )}
                            </div>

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
                                    className={inputClass('email')}
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                                )}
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
                                        autoComplete="new-password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a password"
                                        className={`${inputClass('password')} pr-12`}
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

                                {errors.password && (
                                    <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-[#34494B]">
                                    Confirm password
                                </label>

                                <div className="relative">
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter your password"
                                        className={`${inputClass('confirmPassword')} pr-12`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#849391] hover:text-[#347C80]"
                                    >
                                        {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                    </button>
                                </div>

                                {errors.confirmPassword && (
                                    <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-3 block text-sm font-medium text-[#34494B]">
                                    Choose your role
                                </label>

                                <div className="grid grid-cols-2 gap-3">

                                    {[
                                        {
                                            value: 'student',
                                            title: 'Student',
                                            description: 'Im here to learn',
                                            icon: GraduationCap,
                                        },
                                        {
                                            value: 'mentor',
                                            title: 'Mentor',
                                            description: 'Im here to guide',
                                            icon: UserRound,
                                        },
                                    ].map(({ value, title, description, icon: Icon }) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => handleChange({ target: { name: 'role', value } })}
                                            aria-pressed={formData.role === value}
                                            className={`rounded-lg border p-4 text-left transition-all ${formData.role === value
                                                ? 'border-[#347C80] bg-[#EAF2EF] ring-2 ring-[#347C80]/10'
                                                : 'border-[#DCE4E1] bg-white hover:border-[#8CAFA9]'
                                                }`}
                                        >
                                            <Icon
                                                size={23}
                                                className={formData.role === value ? 'text-[#285B58]' : 'text-[#899794]'}
                                            />

                                            <p className="mt-3 text-sm font-semibold text-[#263F43]">
                                                {title}
                                            </p>

                                            <p className="mt-1 text-xs text-[#84918E]">
                                                {description}
                                            </p>
                                        </button>
                                    ))}

                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-lg bg-[#173B46] py-3.5 text-sm font-semibold text-white transition hover:bg-[#245461] focus:outline-none focus:ring-4 focus:ring-[#347C80]/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? 'Creating your account...' : 'Create account'}
                            </button>

                        </form>

                        <p className="mt-7 text-center text-sm text-[#7C8986]">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-[#286C70] hover:text-[#173B46]">
                                Sign in
                            </Link>
                        </p>

                        <p className="mt-8 text-center text-xs text-[#A0AAA7]">
                            Your journey towards meaningful connections starts here.
                        </p>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Register
