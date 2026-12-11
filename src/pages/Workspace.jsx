import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Wifi, WifiOff } from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import CodeEditor from '../components/workspace/CodeEditor'

const LANGUAGES = [
    { label: 'JavaScript', value: 'javascript' },
    { label: 'Python', value: 'python' },
    { label: 'Java', value: 'java' },
    { label: 'C++', value: 'cpp' },
    { label: 'C', value: 'c' },
    { label: 'TypeScript', value: 'typescript' },
    { label: 'HTML', value: 'html' },
    { label: 'CSS', value: 'css' },
    { label: 'JSON', value: 'json' },
]

const INITIAL_CODE = {
    javascript: '// Welcome to MENTORCONNECT!\n// Start coding together...\n',
    python: '# Welcome to MENTORCONNECT!\n# Start coding together...\n',
    java: '// Welcome to MENTORCONNECT!\n',
    cpp: '// Welcome to MENTORCONNECT!\n',
    c: '// Welcome to MENTORCONNECT!\n',
    typescript: '// Welcome to MENTORCONNECT!\n',
    html: '<!-- Welcome to MENTORCONNECT! -->\n',
    css: '/* Welcome to MENTORCONNECT! */\n',
    json: '{\n  \n}\n',
}

function Workspace() {
    const { sessionId } = useParams()
    const navigate = useNavigate()
    const { socket } = useAuth()

    const [language, setLanguage] = useState('javascript')
    const [code, setCode] = useState(INITIAL_CODE.javascript)
    const [connectionStatus, setConnectionStatus] = useState('Connecting')
    const [workspaceError, setWorkspaceError] = useState('')

    const codeTimerRef = useRef(null)
    const languageTimerRef = useRef(null)
    const applyingRemoteUpdateRef = useRef(false)

    useEffect(() => {
        if (!socket) {
            setConnectionStatus('Disconnected')
            return
        }

        const handleConnect = () => {
            setConnectionStatus('Connected')
            setWorkspaceError('')

            socket.emit(
                'workspace:join',
                { sessionId },
                (result) => {
                    if (!result?.success) {
                        setWorkspaceError(
                            result?.message || 'Unable to join workspace.'
                        )
                    }
                }
            )
        }

        const handleDisconnect = () => {
            setConnectionStatus('Disconnected')
        }

        const handleConnectError = () => {
            setConnectionStatus('Disconnected')
        }

        const handleWorkspaceState = ({ code: savedCode, language: savedLanguage }) => {
            applyingRemoteUpdateRef.current = true

            if (typeof savedCode === 'string') {
                setCode(savedCode)
            }

            if (LANGUAGES.some((item) => item.value === savedLanguage)) {
                setLanguage(savedLanguage)
            }

            if (codeTimerRef.current) {
                clearTimeout(codeTimerRef.current)
                codeTimerRef.current = null
            }

            if (languageTimerRef.current) {
                clearTimeout(languageTimerRef.current)
                languageTimerRef.current = null
            }

            setWorkspaceError('')

            setTimeout(() => {
                applyingRemoteUpdateRef.current = false
            }, 0)
        }
        const handleCodeUpdate = ({ code: remoteCode }) => {
            applyingRemoteUpdateRef.current = true
            setCode(remoteCode)

            if (codeTimerRef.current) {
                clearTimeout(codeTimerRef.current)
                codeTimerRef.current = null
            }

            setTimeout(() => {
                applyingRemoteUpdateRef.current = false
            }, 0)
        }

        const handleLanguageUpdate = ({ language: remoteLanguage }) => {
            if (!LANGUAGES.some((item) => item.value === remoteLanguage)) {
                return
            }

            applyingRemoteUpdateRef.current = true
            setLanguage(remoteLanguage)

            if (codeTimerRef.current) {
                clearTimeout(codeTimerRef.current)
                codeTimerRef.current = null
            }

            setTimeout(() => {
                applyingRemoteUpdateRef.current = false
            }, 0)
        }

        socket.on('connect', handleConnect)
        socket.on('disconnect', handleDisconnect)
        socket.on('connect_error', handleConnectError)
        socket.on('workspace:state', handleWorkspaceState)
        socket.on('workspace:code-update', handleCodeUpdate)
        socket.on('workspace:language-update', handleLanguageUpdate)

        if (socket.connected) {
            handleConnect()
        }

        return () => {
            socket.off('connect', handleConnect)
            socket.off('disconnect', handleDisconnect)
            socket.off('connect_error', handleConnectError)
            socket.off('workspace:state', handleWorkspaceState)
            socket.off('workspace:code-update', handleCodeUpdate)
            socket.off('workspace:language-update', handleLanguageUpdate)

            if (codeTimerRef.current) {
                clearTimeout(codeTimerRef.current)
            }

            if (languageTimerRef.current) {
                clearTimeout(languageTimerRef.current)
            }

            socket.emit('workspace:leave')
        }
    }, [socket, sessionId])

    const handleCodeChange = useCallback((newCode) => {
        setCode(newCode)

        if (applyingRemoteUpdateRef.current || !socket?.connected) {
            return
        }

        if (codeTimerRef.current) {
            clearTimeout(codeTimerRef.current)
        }

        codeTimerRef.current = setTimeout(() => {
            socket.emit(
                'workspace:code-change',
                { code: newCode },
                (result) => {
                    if (!result?.success) {
                        setWorkspaceError(
                            result?.message || 'Code synchronization failed.'
                        )
                    }
                }
            )
        }, 300)
    }, [socket])

    const handleLanguageChange = (newLanguage) => {
        setLanguage(newLanguage)

        if (!socket?.connected) {
            return
        }

        if (languageTimerRef.current) {
            clearTimeout(languageTimerRef.current)
        }

        languageTimerRef.current = setTimeout(() => {
            socket.emit(
                'workspace:language-change',
                { language: newLanguage },
                (result) => {
                    if (!result?.success) {
                        setWorkspaceError(
                            result?.message || 'Language synchronization failed.'
                        )
                    }
                }
            )
        }, 300)
    }

    return (
        <div className="min-h-screen bg-[#F3F2EC]">
            <header className="flex items-center justify-between bg-[#173B46] px-6 py-4 text-white">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="rounded-lg p-2 transition hover:bg-white/10"
                        aria-label="Go back"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div>
                        <h1 className="font-bold tracking-wide">
                            MENTORCONNECT
                        </h1>
                        <p className="text-xs text-[#C5D5D5]">
                            COLLABORATIVE WORKSPACE
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-sm">
                    {connectionStatus === 'Connected' ? (
                        <Wifi size={17} className="text-green-300" />
                    ) : (
                        <WifiOff size={17} className="text-amber-300" />
                    )}

                    <span>{connectionStatus}</span>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold text-[#173B46]">
                            Shared Code Editor
                        </h2>

                        <p className="mt-1 text-sm text-[#74817F]">
                            Collaborate with your mentor or student in real time.
                        </p>
                    </div>

                    <select
                        value={language}
                        onChange={(event) => handleLanguageChange(event.target.value)}
                        className="rounded-lg border border-[#D7E1DC] bg-white px-4 py-2.5 text-sm font-medium text-[#273C40] outline-none focus:border-[#347C80]"
                    >
                        {LANGUAGES.map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="mb-4 rounded-xl border border-[#D7E1DC] bg-white px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#74817F]">
                        Session ID
                    </p>
                    <p className="mt-1 break-all font-mono text-sm text-[#173B46]">
                        {sessionId}
                    </p>
                </div>

                {workspaceError && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {workspaceError}
                    </div>
                )}

                <CodeEditor
                    code={code}
                    language={language}
                    onChange={handleCodeChange}
                />

                <p className="mt-3 text-xs text-[#74817F]">
                    Changes are synchronized with the other participant automatically.
                </p>
            </main>
        </div>
    )
}

export default Workspace
