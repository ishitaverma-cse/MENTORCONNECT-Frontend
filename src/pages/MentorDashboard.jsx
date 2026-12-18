import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Users,
    LogOut,
    Plus,
    Copy,
    RefreshCw,
    Clock3,
    CalendarDays,
    CheckCircle2,
    Play,
    Square,
    AlertCircle,
    GraduationCap,
    Code2,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import {
    createSession,
    getMySessions,
    startSession,
    endSession,
} from '../services/sessionService'

function MentorDashboard() {
    const { user, profile, logout } = useAuth()
    const navigate = useNavigate()

    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [actionLoading, setActionLoading] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [copiedCode, setCopiedCode] = useState('')

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        scheduledAt: '',
        durationMinutes: 60,
    })

    const fetchSessions = useCallback(async () => {
        try {
            setError('')
            const result = await getMySessions()
            setSessions(result.sessions || [])
        } catch (err) {
            setError(err.message || 'Unable to load sessions.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchSessions()
    }, [fetchSessions])

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: name === 'durationMinutes' ? Number(value) : value,
        }))
    }

    const handleCreateSession = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!formData.title.trim()) {
            setError('Please enter a session title.')
            return
        }

        setCreating(true)

        try {
            const result = await createSession({
                title: formData.title.trim(),
                description: formData.description.trim(),
                scheduledAt: formData.scheduledAt
                    ? new Date(formData.scheduledAt).toISOString()
                    : null,
                durationMinutes: formData.durationMinutes,
            })

            setSessions((prev) => [result.session, ...prev])

            setFormData({
                title: '',
                description: '',
                scheduledAt: '',
                durationMinutes: 60,
            })

            setSuccess('Session created successfully!')
        } catch (err) {
            setError(err.message || 'Unable to create session.')
        } finally {
            setCreating(false)
        }
    }

    const handleSessionAction = async (sessionId, action) => {
        setError('')
        setSuccess('')
        setActionLoading(sessionId)

        try {
            if (action === 'start') {
                await startSession(sessionId)
                setSuccess('Session started successfully!')
            } else {
                await endSession(sessionId)
                setSuccess('Session completed successfully!')
            }

            await fetchSessions()
        } catch (err) {
            setError(err.message || 'Unable to update session.')
        } finally {
            setActionLoading('')
        }
    }

    const handleCopyCode = async (code) => {
        try {
            await navigator.clipboard.writeText(code)
            setCopiedCode(code)

            setTimeout(() => {
                setCopiedCode('')
            }, 2000)
        } catch {
            setError('Unable to copy session code.')
        }
    }

    const stats = {
        total: sessions.length,
        active: sessions.filter((s) => s.status === 'active').length,
        completed: sessions.filter((s) => s.status === 'completed').length,
    }

    const formatDate = (date) => {
        if (!date) return 'Not scheduled'

        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }

    const statusStyles = {
        scheduled: 'bg-[#FFF3E8] text-[#A56532]',
        active: 'bg-[#E4F2EA] text-[#286B48]',
        completed: 'bg-[#E8EEF1] text-[#526873]',
        cancelled: 'bg-red-50 text-red-600',
        expired: 'bg-[#F1EFEB] text-[#7C8986]',
    }

    return (
        <div className="min-h-screen bg-[#F3F2EC] text-[#273C40]">

            {/* Header */}
            <header className="bg-[#173B46] text-white shadow-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">

                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5A36B] text-[#173B46]">
                            <Users size={22} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-[0.08em]">
                                MENTORCONNECT
                            </h1>
                            <p className="text-[10px] tracking-[0.2em] text-[#C5D5D5]">
                                MENTOR DASHBOARD
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={async () => {
                            await logout()
                            navigate('/')
                        }} className="flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm transition hover:bg-white/10"
                    >
                        <LogOut size={16} />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

                {/* Welcome */}
                <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#347C80]">
                        Your mentorship space
                    </p>

                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173B46]">
                        Welcome, {profile?.full_name || 'Mentor'}.
                    </h2>

                    <p className="mt-2 text-sm text-[#74817F]">
                        Create sessions, connect with students and guide their growth.
                    </p>
                </div>

                {/* Notifications */}
                {error && (
                    <div role="alert" className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}

                {success && (
                    <div role="status" className="mb-5 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                        <CheckCircle2 size={18} />
                        {success}
                    </div>
                )}

                {/* Statistics */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

                    {[
                        {
                            label: 'Total Sessions',
                            value: stats.total,
                            icon: CalendarDays,
                            color: 'text-[#173B46]',
                        },
                        {
                            label: 'Active Sessions',
                            value: stats.active,
                            icon: Play,
                            color: 'text-[#347C80]',
                        },
                        {
                            label: 'Completed Sessions',
                            value: stats.completed,
                            icon: CheckCircle2,
                            color: 'text-[#B77943]',
                        },
                    ].map((stat) => {
                        const Icon = stat.icon

                        return (
                            <div
                                key={stat.label}
                                className="rounded-xl border border-[#E2E6E1] bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-[#74817F]">
                                        {stat.label}
                                    </p>
                                    <Icon size={20} className={stat.color} />
                                </div>

                                <p className={`mt-3 text-3xl font-semibold ${stat.color}`}>
                                    {stat.value}
                                </p>
                            </div>
                        )
                    })}
                </div>

                {/* Create Session */}
                <section className="mb-8 rounded-xl border border-[#E2E6E1] bg-white p-6 shadow-sm sm:p-8">

                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F0EC] text-[#285B58]">
                            <Plus size={22} />
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold text-[#173B46]">
                                Create a mentorship session
                            </h3>
                            <p className="mt-1 text-sm text-[#74817F]">
                                Set up a session and share its code with a student.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleCreateSession} className="space-y-5">

                        <div>
                            <label htmlFor="title" className="mb-2 block text-sm font-medium text-[#34494B]">
                                Session title *
                            </label>

                            <input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                maxLength={100}
                                placeholder="e.g. React.js Mentorship"
                                className="w-full rounded-lg border border-[#DCE4E1] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10"
                            />
                        </div>

                        <div>
                            <label htmlFor="description" className="mb-2 block text-sm font-medium text-[#34494B]">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                placeholder="What will students learn in this session?"
                                className="w-full resize-none rounded-lg border border-[#DCE4E1] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10"
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">

                            <div>
                                <label htmlFor="scheduledAt" className="mb-2 block text-sm font-medium text-[#34494B]">
                                    Schedule date and time
                                </label>

                                <input
                                    id="scheduledAt"
                                    name="scheduledAt"
                                    type="datetime-local"
                                    value={formData.scheduledAt}
                                    onChange={handleChange}
                                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                                    className="w-full rounded-lg border border-[#DCE4E1] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10"
                                />
                            </div>

                            <div>
                                <label htmlFor="durationMinutes" className="mb-2 block text-sm font-medium text-[#34494B]">
                                    Duration
                                </label>

                                <select
                                    id="durationMinutes"
                                    name="durationMinutes"
                                    value={formData.durationMinutes}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-[#DCE4E1] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10"
                                >
                                    <option value={30}>30 minutes</option>
                                    <option value={45}>45 minutes</option>
                                    <option value={60}>1 hour</option>
                                    <option value={90}>1.5 hours</option>
                                    <option value={120}>2 hours</option>
                                    <option value={180}>3 hours</option>
                                    <option value={240}>4 hours</option>
                                    <option value={480}>8 hours</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={creating}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#173B46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#245461] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus size={17} />
                            {creating ? 'Creating session...' : 'Create session'}
                        </button>
                    </form>
                </section>

                {/* Sessions */}
                <section className="rounded-xl border border-[#E2E6E1] bg-white p-6 shadow-sm sm:p-8">

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-lg font-semibold text-[#173B46]">
                                Your sessions
                            </h3>
                            <p className="mt-1 text-sm text-[#74817F]">
                                Manage your mentorship sessions.
                            </p>
                        </div>

                        <button
                            onClick={fetchSessions}
                            disabled={loading}
                            className="flex items-center gap-2 rounded-lg border border-[#DCE4E1] px-4 py-2 text-sm font-medium text-[#347C80] transition hover:bg-[#E8F0EC] disabled:opacity-50"
                        >
                            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-sm text-[#74817F]">
                            Loading your sessions...
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="rounded-xl bg-[#F3F2EC] px-5 py-12 text-center">
                            <GraduationCap size={35} className="mx-auto text-[#347C80]" />
                            <h4 className="mt-4 font-semibold text-[#173B46]">
                                No sessions yet
                            </h4>
                            <p className="mt-2 text-sm text-[#74817F]">
                                Create your first mentorship session to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="rounded-xl border border-[#E2E6E1] p-5 transition hover:border-[#B9CFCA]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">

                                        <div>
                                            <h4 className="font-semibold text-[#173B46]">
                                                {session.title}
                                            </h4>

                                            <p className="mt-1 text-sm text-[#74817F]">
                                                {session.description || 'No description provided.'}
                                            </p>
                                        </div>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[session.status] || statusStyles.scheduled}`}>
                                            {session.status}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid gap-3 text-sm text-[#74817F] sm:grid-cols-2">

                                        <div className="flex items-center gap-2">
                                            <CalendarDays size={16} />
                                            {formatDate(session.scheduled_at)}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Clock3 size={16} />
                                            {session.duration_minutes} minutes
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Users size={16} />
                                            {session.student_id ? 'Student joined' : 'Awaiting student'}
                                        </div>

                                        {session.started_at && (
                                            <div className="flex items-center gap-2">
                                                <Play size={16} />
                                                Started: {formatDate(session.started_at)}
                                            </div>
                                        )}

                                        {session.ended_at && (
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={16} />
                                                Ended: {formatDate(session.ended_at)}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECE8] pt-4">

                                        <button
                                            onClick={() => handleCopyCode(session.session_code)}
                                            className="flex items-center gap-2 rounded-lg bg-[#F3F2EC] px-3 py-2 text-xs font-semibold tracking-wider text-[#285B58] transition hover:bg-[#E8F0EC]"
                                        >
                                            <Copy size={14} />
                                            {copiedCode === session.session_code
                                                ? 'COPIED!'
                                                : session.session_code}
                                        </button>

                                        <div className="flex flex-wrap gap-2">
                                            {session.status === 'active' && (
                                                <button
                                                    onClick={() => navigate(`/workspace/${session.id}`)}
                                                    className="flex items-center gap-2 rounded-lg bg-[#E5A36B] px-4 py-2 text-xs font-semibold text-[#173B46] transition hover:bg-[#D8955E]"
                                                >
                                                    <Code2 size={14} />
                                                    Open Workspace
                                                </button>
                                            )}

                                            {session.status === 'scheduled' && session.student_id && (
                                                <button
                                                    onClick={() => handleSessionAction(session.id, 'start')}
                                                    disabled={actionLoading === session.id}
                                                    className="flex items-center gap-2 rounded-lg bg-[#347C80] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#28676A] disabled:opacity-50"
                                                >
                                                    <Play size={14} />
                                                    Start session
                                                </button>
                                            )}

                                            {session.status === 'active' && (
                                                <button
                                                    onClick={() => handleSessionAction(session.id, 'end')}
                                                    disabled={actionLoading === session.id}
                                                    className="flex items-center gap-2 rounded-lg bg-[#173B46] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#245461] disabled:opacity-50"
                                                >
                                                    <Square size={13} />
                                                    End session
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <p className="mt-8 text-center text-xs text-[#9AA6A5]">
                    MENTORCONNECT · CONNECT · LEARN · GROW
                </p>
            </main>
        </div>
    )
}

export default MentorDashboard
