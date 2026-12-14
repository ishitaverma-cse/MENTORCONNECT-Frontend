import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    ArrowLeft,
    Wifi,
    WifiOff,
    Folder,
    Users,
    MessageCircle,
    Code2,
    Video,
    MicOff,
    VideoOff,
    X,
    PanelRight,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import CodeEditor from '../components/workspace/CodeEditor'
import ChatPanel from '../components/workspace/ChatPanel'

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
    const { socket, user } = useAuth()

    const [language, setLanguage] = useState('javascript')
    const [code, setCode] = useState(INITIAL_CODE.javascript)
    const [connectionStatus, setConnectionStatus] = useState('Connecting')
    const [workspaceError, setWorkspaceError] = useState('')
    const [messages, setMessages] = useState([])
    const [chatOpen, setChatOpen] = useState(false)
    const [videoOpen, setVideoOpen] = useState(false)
    const [explorerOpen, setExplorerOpen] = useState(true)

    const codeTimerRef = useRef(null)
    const languageTimerRef = useRef(null)
    const applyingRemoteUpdateRef = useRef(false)

    useEffect(() => {
        setMessages([])

        if (!socket) {
            setConnectionStatus('Disconnected')
            return
        }

        const handleConnect = () => {
            setConnectionStatus('Connected')
            setWorkspaceError('')

            socket.emit('workspace:join', { sessionId }, (result) => {
                if (!result?.success) {
                    setWorkspaceError(
                        result?.message || 'Unable to join workspace.'
                    )
                }
            })
        }

        const handleDisconnect = () => setConnectionStatus('Disconnected')
        const handleConnectError = () => setConnectionStatus('Disconnected')

        const handleWorkspaceState = ({
            code: savedCode,
            language: savedLanguage,
        }) => {
            applyingRemoteUpdateRef.current = true

            if (typeof savedCode === 'string') setCode(savedCode)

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
            if (!LANGUAGES.some((item) => item.value === remoteLanguage)) return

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

        const handleChatHistory = ({ messages: history = [] }) => {
            setMessages(history)
        }

        const handleNewMessage = ({ message }) => {
            if (!message) return

            setMessages((previous) => {
                if (previous.some((item) => item.id === message.id)) {
                    return previous
                }

                return [...previous, message]
            })
        }

        socket.on('connect', handleConnect)
        socket.on('disconnect', handleDisconnect)
        socket.on('connect_error', handleConnectError)
        socket.on('workspace:state', handleWorkspaceState)
        socket.on('workspace:code-update', handleCodeUpdate)
        socket.on('workspace:language-update', handleLanguageUpdate)
        socket.on('chat:history', handleChatHistory)
        socket.on('chat:new-message', handleNewMessage)

        if (socket.connected) handleConnect()

        return () => {
            socket.off('connect', handleConnect)
            socket.off('disconnect', handleDisconnect)
            socket.off('connect_error', handleConnectError)
            socket.off('workspace:state', handleWorkspaceState)
            socket.off('workspace:code-update', handleCodeUpdate)
            socket.off('workspace:language-update', handleLanguageUpdate)
            socket.off('chat:history', handleChatHistory)
            socket.off('chat:new-message', handleNewMessage)

            if (codeTimerRef.current) clearTimeout(codeTimerRef.current)
            if (languageTimerRef.current) clearTimeout(languageTimerRef.current)

            socket.emit('workspace:leave')
        }
    }, [socket, sessionId])

    const handleCodeChange = useCallback((newCode) => {
        setCode(newCode)

        if (applyingRemoteUpdateRef.current || !socket?.connected) return

        if (codeTimerRef.current) clearTimeout(codeTimerRef.current)

        codeTimerRef.current = setTimeout(() => {
            socket.emit('workspace:code-change', { code: newCode }, (result) => {
                if (!result?.success) {
                    setWorkspaceError(
                        result?.message || 'Code synchronization failed.'
                    )
                }
            })
        }, 300)
    }, [socket])

    const handleLanguageChange = (newLanguage) => {
        setLanguage(newLanguage)

        if (!socket?.connected) return

        if (languageTimerRef.current) clearTimeout(languageTimerRef.current)

        languageTimerRef.current = setTimeout(() => {
            socket.emit('workspace:language-change', { language: newLanguage }, (result) => {
                if (!result?.success) {
                    setWorkspaceError(
                        result?.message || 'Language synchronization failed.'
                    )
                }
            })
        }, 300)
    }

    const handleSendMessage = useCallback((content) => {
        if (!socket?.connected) {
            setWorkspaceError('Chat is currently disconnected.')
            return
        }

        socket.emit('chat:send', { content }, (result) => {
            if (!result?.success) {
                setWorkspaceError(result?.message || 'Unable to send message.')
            }
        })
    }, [socket])

    const toggleChat = () => {
        setChatOpen((previous) => !previous)
        setVideoOpen(false)
    }

    const toggleVideo = () => {
        setVideoOpen((previous) => !previous)
        setChatOpen(false)
    }

    return (
        <div className="flex h-dvh flex-col overflow-hidden bg-[#F3F2EC] text-[#273C40]">

            {/* Top Toolbar */}
            <header className="z-30 flex h-20 shrink-0 items-center justify-between border-b border-white/10 bg-[#173B46] px-5 sm:px-8">

                <div className="flex min-w-0 items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        title="Go back"
                        className="rounded-lg p-2 text-white/75 transition hover:bg-white/10 hover:text-white"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5A36B] text-[#173B46]">
                        <Users size={22} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-bold tracking-[0.08em] text-white">
                            MENTORCONNECT
                        </h1>
                        <p className="text-[10px] tracking-[0.2em] text-[#C5D5D5]">
                            COLLABORATIVE WORKSPACE
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4">

                    <select
                        value={language}
                        onChange={(event) => handleLanguageChange(event.target.value)}
                        className="max-w-[125px] rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white outline-none transition focus:border-[#E5A36B] sm:max-w-none"
                    >
                        {LANGUAGES.map((item) => (
                            <option
                                key={item.value}
                                value={item.value}
                                className="bg-white text-[#173B46]"
                            >
                                {item.label}
                            </option>
                        ))}
                    </select>

                    <div className="hidden items-center gap-2 text-xs sm:flex">
                        {connectionStatus === 'Connected' ? (
                            <Wifi size={15} className="text-[#8BD5BD]" />
                        ) : (
                            <WifiOff size={15} className="text-[#E5A36B]" />
                        )}
                        <span className="text-[#C5D5D5]">
                            {connectionStatus}
                        </span>
                    </div>

                    <button
                        onClick={toggleChat}
                        title="Toggle session chat"
                        className={`rounded-lg p-2 transition ${chatOpen
                            ? 'bg-[#E5A36B] text-[#173B46]'
                            : 'text-white/75 hover:bg-white/10 hover:text-white'
                            }`}
                    >
                        <MessageCircle size={19} />
                    </button>

                    <button
                        onClick={toggleVideo}
                        title="Open video panel"
                        className={`rounded-lg p-2 transition ${videoOpen
                            ? 'bg-[#E5A36B] text-[#173B46]'
                            : 'text-white/75 hover:bg-white/10 hover:text-white'
                            }`}
                    >
                        <Video size={19} />
                    </button>
                </div>
            </header>

            {/* Workspace Body */}
            <div className="relative flex min-h-0 flex-1 overflow-hidden">

                {/* Activity Bar */}
                <aside className="z-10 flex w-[64px] shrink-0 flex-col items-center border-r border-[#E1E6DF] bg-white py-4">

                    <button
                        onClick={() => {
                            setExplorerOpen((previous) => !previous)
                            setChatOpen(false)
                            setVideoOpen(false)
                        }}
                        title={explorerOpen ? 'Collapse Explorer' : 'Expand Explorer'}
                        aria-label={explorerOpen ? 'Collapse Explorer' : 'Expand Explorer'}
                        className={`mb-4 rounded-lg p-2.5 transition ${explorerOpen
                            ? 'bg-[#E8F0EC] text-[#347C80] ring-1 ring-[#347C80]/15'
                            : 'text-[#74817F] hover:bg-[#E8F0EC] hover:text-[#347C80]'
                            }`}
                    >
                        {explorerOpen
                            ? <PanelLeftClose size={21} />
                            : <PanelLeftOpen size={21} />
                        }
                    </button>

                    <button
                        onClick={() => {
                            toggleChat()
                        }}
                        title="Chat"
                        className={`mb-4 rounded-lg p-2.5 ${chatOpen
                            ? 'bg-[#E8F0EC] text-[#347C80] ring-1 ring-[#347C80]/15'
                            : 'text-[#74817F] hover:bg-[#F3F2EC] hover:text-[#173B46]'
                            }`}
                    >
                        <MessageCircle size={21} />
                    </button>

                    <button
                        onClick={() => {
                            toggleVideo()
                        }}
                        title="Video chat"
                        aria-label="Video chat"
                        className={`mb-4 rounded-lg p-2.5 transition ${videoOpen
                            ? 'bg-[#E8F0EC] text-[#347C80] ring-1 ring-[#347C80]/15'
                            : 'text-[#74817F] hover:bg-[#E8F0EC] hover:text-[#347C80]'
                            }`}
                    >
                        <Video size={21} />
                    </button>

                </aside>

                {/* Explorer Sidebar */}
                {explorerOpen && (
                    <aside className="hidden w-[235px] shrink-0 border-r border-[#E1E6DF] bg-[#F3F2EC] md:block">

                        {/* Explorer Header */}
                        <div className="flex h-12 items-center justify-between border-b border-[#E1E6DF] bg-[#DCE8E4] px-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#173B46]">
                                Explorer
                            </span>

                            <Folder size={16} className="text-[#347C80]" />
                        </div>
                        
                        {/* Project Files */}
                        <div className="px-3 pt-3">
                            <div className="mb-2 flex items-center gap-2 rounded-lg border border-[#E2E6E1] bg-white px-2 py-2.5 text-xs font-semibold text-[#273C40]">
                                <Folder size={15} className="text-[#B77943]" />
                                MENTORCONNECT
                            </div>

                            <div className="space-y-1 pl-3">
                                <div className="flex items-center gap-2 rounded-lg border border-[#D7E8E2] bg-[#E8F0EC] px-2 py-2.5 text-xs font-medium text-[#347C80]">
                                    <Code2 size={14} />
                                    shared-code.{language === 'python' ? 'py' : language === 'javascript' ? 'js' : language}
                                </div>
                            </div>
                        </div>
                    </aside>
                )}

                {/* Main Editor */}
                <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F3F2EC]">
                    <div className="flex h-11 shrink-0 items-center justify-between border-b border-[#E1E6DF] bg-white px-4">
                        <div className="flex items-center gap-2 text-xs">
                            <Code2 size={14} className="text-[#E5A36B]" />
                            <span className="text-[#273C40]">
                                shared-code
                            </span>
                            <span className="text-[#74817F]">
                                / {language}
                            </span>
                        </div>

                        <button
                            onClick={toggleChat}
                            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-[#74817F] transition hover:bg-white/10 hover:text-[#173B46]"
                        >
                            <PanelRight size={15} />
                            <span className="hidden sm:inline">
                                {chatOpen ? 'Hide chat' : 'Open chat'}
                            </span>
                        </button>
                    </div>

                    {workspaceError && (
                        <div className="absolute left-3 right-3 top-3 z-20 flex items-center justify-between rounded-lg border border-red-400/30 bg-[#4A2929] px-3 py-2 text-xs text-red-100 shadow-lg">
                            <span>{workspaceError}</span>
                            <button onClick={() => setWorkspaceError('')}>
                                <X size={15} />
                            </button>
                        </div>
                    )}

                    <div className="min-h-0 flex-1 overflow-hidden">
                        <CodeEditor
                            code={code}
                            language={language}
                            onChange={handleCodeChange}
                            height="100%"
                        />
                    </div>
                </main>

                {/* Floating Chat Window */}
                {chatOpen && (
                    <div className="absolute bottom-4 right-4 top-4 z-20 w-[min(410px,calc(100%-32px))] overflow-hidden rounded-2xl border-2 border-[#C7DAD2] bg-[#F3F2EC] shadow-[0_24px_70px_rgba(23,59,70,0.28)] ring-1 ring-[#173B46]/10">
                        <ChatPanel
                            messages={messages}
                            currentUserId={user?.id}
                            onSendMessage={handleSendMessage}
                            disabled={connectionStatus !== 'Connected'}
                            className="h-full rounded-[14px] border-0 shadow-none"
                        />
                    </div>
                )}

                {/* Floating Video Placeholder */}
                {videoOpen && (
                    <div className="absolute bottom-4 right-4 z-30 w-[min(370px,calc(100%-24px))] overflow-hidden rounded-xl border border-white/15 bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/10 px-3 py-3">
                            <div>
                                <p className="text-sm font-semibold text-[#173B46]">
                                    Video chat
                                </p>
                                <p className="text-[10px] text-[#74817F]">
                                    Video calling coming soon
                                </p>
                            </div>

                            <button
                                onClick={() => setVideoOpen(false)}
                                className="rounded-md p-1.5 text-[#74817F] hover:bg-white/10 hover:text-[#173B46]"
                                aria-label="Close video panel"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-3">
                            {['Mentor', 'Student'].map((participant) => (
                                <div
                                    key={participant}
                                    className="flex h-28 flex-col items-center justify-center gap-2 rounded-lg border border-[#E1E6DF] bg-[#E8F0EC]"                                >
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DCE8E4]">
                                        <Users size={21} className="text-[#347C80]" />                                    </div>
                                    <span className="text-xs text-[#173B46]">
                                        {participant}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-center gap-3 border-t border-white/10 p-3">
                            <button disabled title="Microphone coming soon" className="rounded-full bg-white/10 p-3 text-[#74817F] disabled:opacity-60">
                                <MicOff size={17} />
                            </button>
                            <button disabled title="Camera coming soon" className="rounded-full bg-white/10 p-3 text-[#74817F] disabled:opacity-60">
                                <VideoOff size={17} />
                            </button>
                            <button
                                onClick={() => setVideoOpen(false)}
                                title="Close placeholder"
                                className="rounded-full bg-red-500/20 p-3 text-red-300 hover:bg-red-500/30"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Status Bar */}
            <footer className="z-30 flex h-7 shrink-0 items-center justify-between border-t border-[#E1E6DF] bg-white px-3 text-[10px] text-[#74817F]">
                <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                        {connectionStatus === 'Connected' ? (
                            <Wifi size={12} className="text-emerald-400" />
                        ) : (
                            <WifiOff size={12} className="text-amber-400" />
                        )}
                        {connectionStatus}
                    </span>
                    <span className="hidden sm:inline">
                        Live collaboration
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <span>{language.toUpperCase()}</span>
                    <span className="hidden sm:inline">
                        MENTORCONNECT Workspace
                    </span>
                </div>
            </footer>
        </div>
    )
}

export default Workspace
