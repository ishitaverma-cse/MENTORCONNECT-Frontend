import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    GraduationCap,
    LogOut,
    Users,
    Plus,
    CalendarDays,
    Clock3,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    Code2,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import {
    getMySessions,
    joinSession,
} from '../services/sessionService'

function StudentDashboard() {
    const { profile, logout } = useAuth()
    const navigate = useNavigate()

    const [sessions, setSessions] = useState([])
    const [sessionCode, setSessionCode] = useState('')
    const [loading, setLoading] = useState(true)
    const [joining, setJoining] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchSessions = useCallback(async () => {
        try {
            setError('')
            const result = await getMySessions()
            setSessions(result.sessions || [])
        } catch (err) {
            setError(err.message || 'Unable to load your sessions.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchSessions()
    }, [fetchSessions])

    const handleJoinSession = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const normalizedCode = sessionCode.trim().toUpperCase()

        if (!normalizedCode) {
            setError('Please enter a session code.')
            return
        }

        if (!/^[A-F0-9]{12}$/.test(normalizedCode)) {
            setError('Please enter a valid 12-character session code.')
            return
        }

        setJoining(true)

        try {
            const result = await joinSession(normalizedCode)

            setSessionCode('')
            setSuccess(result.message || 'You have joined the session successfully.')

            await fetchSessions()
        } catch (err) {
            setError(err.message || 'Unable to join the session.')
        } finally {
            setJoining(false)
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
                            <GraduationCap size={23} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-[0.08em]">
                                MENTORCONNECT
                            </h1>
                            <p className="text-[10px] tracking-[0.2em] text-[#C5D5D5]">
                                STUDENT DASHBOARD
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={logout}
                        className="flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm transition hover:bg-white/10"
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
                        Your learning space
                    </p>

                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#173B46]">
                        Welcome, {profile?.full_name || 'Student'}.
                    </h2>

                    <p className="mt-2 text-sm text-[#74817F]">
                        Connect with mentors, join sessions and keep growing.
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
                            label: 'Joined Sessions',
                            value: stats.total,
                            icon: CalendarDays,
                            color: 'text-[#173B46]',
                        },
                        {
                            label: 'Active Sessions',
                            value: stats.active,
                            icon: Users,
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

                {/* Join Session */}
                <section className="mb-8 rounded-xl border border-[#E2E6E1] bg-white p-6 shadow-sm sm:p-8">

                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F0EC] text-[#285B58]">
                            <Plus size={22} />
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold text-[#173B46]">
                                Join a mentorship session
                            </h3>
                            <p className="mt-1 text-sm text-[#74817F]">
                                Enter the session code shared by your mentor.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleJoinSession} className="flex flex-col gap-4 sm:flex-row">

                        <input
                            type="text"
                            value={sessionCode}
                            onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                            maxLength={12}
                            placeholder="Enter 12-character session code"
                            className="min-w-0 flex-1 rounded-lg border border-[#DCE4E1] bg-white px-4 py-3 text-sm uppercase tracking-wider outline-none transition placeholder:normal-case placeholder:tracking-normal focus:border-[#347C80] focus:ring-4 focus:ring-[#347C80]/10"
                        />

                        <button
                            type="submit"
                            disabled={joining}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#173B46] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#245461] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus size={17} />
                            {joining ? 'Joining...' : 'Join session'}
                        </button>
                    </form>
                </section>

                {/* Joined Sessions */}
                <section className="rounded-xl border border-[#E2E6E1] bg-white p-6 shadow-sm sm:p-8">

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-lg font-semibold text-[#173B46]">
                                My mentorship sessions
                            </h3>
                            <p className="mt-1 text-sm text-[#74817F]">
                                Sessions you have joined.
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
                                No sessions joined yet
                            </h4>
                            <p className="mt-2 text-sm text-[#74817F]">
                                Enter a session code above to join your first mentorship session.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {sessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="rounded-xl border border-[#E2E6E1] p-5"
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

                                        {session.started_at && (
                                            <div className="flex items-center gap-2">
                                                <Users size={16} />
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

                                    {session.status === 'active' && (
                                        <div className="mt-5 border-t border-[#E8ECE8] pt-4">
                                            <button
                                                onClick={() => navigate(`/workspace/${session.id}`)}
                                                className="flex items-center gap-2 rounded-lg bg-[#E5A36B] px-4 py-2.5 text-xs font-semibold text-[#173B46] transition hover:bg-[#D8955E]"
                                            >
                                                <Code2 size={15} />
                                                Open Workspace
                                            </button>
                                        </div>
                                    )}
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

export default StudentDashboard
