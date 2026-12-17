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
    Mic,
    MicOff,
    VideoOff,
    Phone,
    PhoneOff,
    X,
    PanelRight,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import CodeEditor from '../components/workspace/CodeEditor'
import ChatPanel from '../components/workspace/ChatPanel'
import { supabase } from '../lib/supabase'
import { getMySessions } from '../services/sessionService'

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

const RTC_CONFIGURATION = {
    iceServers: [
        {
            urls: 'stun:stun.l.google.com:19302',
        },
    ],
}

function Workspace() {
    const { sessionId } = useParams()
    const navigate = useNavigate()
    const { socket, user, role, profile } = useAuth()

    const [language, setLanguage] = useState('javascript')
    const [code, setCode] = useState(INITIAL_CODE.javascript)
    const [connectionStatus, setConnectionStatus] = useState('Connecting')
    const [workspaceError, setWorkspaceError] = useState('')
    const [messages, setMessages] = useState([])
    const [chatOpen, setChatOpen] = useState(false)
    const [videoOpen, setVideoOpen] = useState(false)
    const [explorerOpen, setExplorerOpen] = useState(true)

    const [sessionDetails, setSessionDetails] = useState(null)
    const [sessionDetailsLoading, setSessionDetailsLoading] = useState(true)
    const [sessionDetailsError, setSessionDetailsError] = useState('')

    const codeTimerRef = useRef(null)
    const languageTimerRef = useRef(null)
    const applyingRemoteUpdateRef = useRef(false)

    // WebRTC references
    const peerConnectionRef = useRef(null)
    const localStreamRef = useRef(null)
    const pendingIceCandidatesRef = useRef([])
    const callTimeoutRef = useRef(null)
    const connectionRecoveryTimeoutRef = useRef(null)
    const localVideoRef = useRef(null)
    const remoteVideoRef = useRef(null)

    // Draggable video panel
    const workspaceAreaRef = useRef(null)
    const videoPanelRef = useRef(null)
    const videoDragRef = useRef(null)

    const [videoPanelPosition, setVideoPanelPosition] = useState({
        x: 0,
        y: 0,
    })

    // Video call state
    const [localStream, setLocalStream] = useState(null)
    const [remoteStream, setRemoteStream] = useState(null)
    const [callStatus, setCallStatus] = useState('idle')
    const callStatusRef = useRef(callStatus)
    const [incomingCall, setIncomingCall] = useState(false)
    const [callError, setCallError] = useState('')
    const [isMicMuted, setIsMicMuted] = useState(false)
    const [isCameraOff, setIsCameraOff] = useState(false)

    useEffect(() => {
        callStatusRef.current = callStatus
    }, [callStatus])

    // Fetch current session and the other participant's profile
    useEffect(() => {
        let isMounted = true

        const fetchSessionDetails = async () => {
            try {
                setSessionDetailsLoading(true)
                setSessionDetailsError('')

                const result = await getMySessions()

                const currentSession = result.sessions?.find(
                    (session) => session.id === sessionId
                )

                if (!currentSession) {
                    throw new Error('Session details could not be found.')
                }

                const otherParticipantId =
                    role === 'mentor'
                        ? currentSession.student_id
                        : currentSession.mentor_id

                let otherParticipantName = null

                if (otherParticipantId) {
                    const { data, error } = await supabase
                        .from('profiles')
                        .select('full_name')
                        .eq('id', otherParticipantId)
                        .single()

                    if (error) throw error

                    otherParticipantName = data?.full_name || null
                }

                if (isMounted) {
                    setSessionDetails({
                        ...currentSession,
                        otherParticipantName,
                    })
                }
            } catch (error) {
                console.error('Session details fetch failed:', error)

                if (isMounted) {
                    setSessionDetailsError(
                        error.message || 'Unable to load session details.'
                    )
                }
            } finally {
                if (isMounted) {
                    setSessionDetailsLoading(false)
                }
            }
        }

        if (sessionId && role) {
            fetchSessionDetails()
        }

        return () => {
            isMounted = false
        }
    }, [sessionId, role])

    // Request access to camera and microphone
    const getLocalMedia = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            })

            localStreamRef.current = stream
            setLocalStream(stream)
            setCallError('')

            return stream

        }
        catch (error) {
            console.error('Camera/microphone access error:', error)

            let message = 'Unable to access your camera or microphone.'

            switch (error.name) {
                case 'NotAllowedError':
                case 'PermissionDeniedError':
                    message = 'Camera or microphone permission was denied. Please allow access in your browser settings and try again.'
                    break

                case 'NotFoundError':
                case 'DevicesNotFoundError':
                    message = 'No camera or microphone was found on your device.'
                    break

                case 'NotReadableError':
                case 'TrackStartError':
                    message = 'Your camera or microphone may already be in use by another application.'
                    break

                case 'OverconstrainedError':
                    message = 'Your camera or microphone does not support the requested settings.'
                    break

                case 'SecurityError':
                    message = 'Camera and microphone access requires a secure connection.'
                    break

                case 'AbortError':
                    message = 'Camera or microphone access was interrupted. Please try again.'
                    break

                default:
                    message = 'Something went wrong while accessing your camera or microphone. Please try again.'
            }

            setCallError(message)
            throw error
        }
    }

    // Create the WebRTC peer connection
    const createPeerConnection = (stream) => {
        if (peerConnectionRef.current) {
            return peerConnectionRef.current
        }

        const peerConnection = new RTCPeerConnection(
            RTC_CONFIGURATION
        )

        peerConnectionRef.current = peerConnection

        // Add local camera and microphone tracks
        stream.getTracks().forEach((track) => {
            peerConnection.addTrack(track, stream)
        })

        // Send ICE candidates to the other participant
        peerConnection.onicecandidate = (event) => {
            if (!event.candidate || !socket?.connected) return

            socket.emit(
                'call:ice-candidate',
                { candidate: event.candidate.toJSON() },
                (result) => {
                    if (!result?.success) {
                        setCallError(
                            result?.message || 'Unable to exchange network candidates.'
                        )
                    }
                }
            )
        }

        // Receive the other participant's media
        peerConnection.ontrack = (event) => {
            const stream = event.streams[0]

            if (stream) {
                setRemoteStream(stream)
            }
        }

        // Track connection status and handle network interruptions
        peerConnection.onconnectionstatechange = () => {
            const state = peerConnection.connectionState

            if (state === 'connected') {
                if (connectionRecoveryTimeoutRef.current) {
                    clearTimeout(connectionRecoveryTimeoutRef.current)
                    connectionRecoveryTimeoutRef.current = null
                }

                setCallStatus('connected')
                setCallError('')
            } else if (state === 'connecting') {
                setCallStatus('connecting')
            } else if (state === 'disconnected') {
                setCallStatus('disconnected')

                // Allow temporary network interruptions to recover
                if (!connectionRecoveryTimeoutRef.current) {
                    connectionRecoveryTimeoutRef.current = setTimeout(() => {
                        if (
                            peerConnectionRef.current === peerConnection &&
                            peerConnection.connectionState === 'disconnected'
                        ) {
                            cleanupCall()
                            setCallError(
                                'The video connection was lost. Please start another call.'
                            )
                        }

                        connectionRecoveryTimeoutRef.current = null
                    }, 10000)
                }
            } else if (state === 'failed') {
                cleanupCall()
                setCallError(
                    'Unable to establish the video connection. Please try again.'
                )
            } else if (state === 'closed') {
                setCallStatus('idle')
            }
        }

        return peerConnection
    }

    // Add an incoming ICE candidate or queue it until remote description is ready
    const addRemoteIceCandidate = async (candidate) => {
        const peerConnection = peerConnectionRef.current

        if (!peerConnection || !peerConnection.remoteDescription) {
            pendingIceCandidatesRef.current.push(candidate)
            return
        }

        try {
            await peerConnection.addIceCandidate(
                new RTCIceCandidate(candidate)
            )
        } catch (error) {
            console.error('Unable to add ICE candidate:', error)
        }
    }

    // Process candidates received before the remote description
    const processPendingIceCandidates = async () => {
        const peerConnection = peerConnectionRef.current

        if (!peerConnection?.remoteDescription) return

        const candidates = [...pendingIceCandidatesRef.current]
        pendingIceCandidatesRef.current = []

        for (const candidate of candidates) {
            try {
                await peerConnection.addIceCandidate(
                    new RTCIceCandidate(candidate)
                )
            } catch (error) {
                console.error('Unable to process ICE candidate:', error)
            }
        }
    }

    // Close the current video call and release local media resources
    const cleanupCall = (preserveError = false) => {
        if (callTimeoutRef.current) {
            clearTimeout(callTimeoutRef.current)
            callTimeoutRef.current = null
        }

        if (connectionRecoveryTimeoutRef.current) {
            clearTimeout(connectionRecoveryTimeoutRef.current)
            connectionRecoveryTimeoutRef.current = null
        }

        if (peerConnectionRef.current) {
            peerConnectionRef.current.ontrack = null
            peerConnectionRef.current.onicecandidate = null
            peerConnectionRef.current.onconnectionstatechange = null
            peerConnectionRef.current.close()
            peerConnectionRef.current = null
        }

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track) => {
                track.stop()
            })

            localStreamRef.current = null
        }

        pendingIceCandidatesRef.current = []
        setLocalStream(null)
        setRemoteStream(null)
        setIncomingCall(false)
        setCallStatus('idle')
        if (!preserveError) {
            setCallError('')
        }
        setIsMicMuted(false)
        setIsCameraOff(false)
    }

    // Clean up video call resources when leaving the workspace
    useEffect(() => {
        return () => {
            const status = callStatusRef.current

            // Notify the other participant before leaving
            if (socket?.connected && status !== 'idle') {
                if (status === 'incoming' || status === 'ringing') {
                    socket.emit('call:decline')
                } else if (role === 'mentor') {
                    socket.emit('call:end')
                } else if (role === 'student') {
                    socket.emit('call:leave')
                }
            }

            // Close the WebRTC connection
            if (peerConnectionRef.current) {
                peerConnectionRef.current.close()
                peerConnectionRef.current = null
            }

            // Stop camera and microphone
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => {
                    track.stop()
                })

                localStreamRef.current = null
            }

            // Clear pending ICE candidates
            pendingIceCandidatesRef.current = []
        }
    }, [socket, role])

    // Initiate a video call
    const handleStartCall = async () => {
        if (!socket?.connected) {
            setCallError('Workspace connection is unavailable.')
            return
        }

        if (callStatus !== 'idle') return

        setCallError('')

        try {
            await getLocalMedia()

            socket.emit('call:request', (result) => {
                if (!result?.success) {
                    cleanupCall()
                    setCallError(
                        result?.message || 'Unable to send call request.'
                    )
                    return
                }

                setCallStatus('ringing')

                // Automatically cancel if the other participant does not respond
                callTimeoutRef.current = setTimeout(() => {
                    if (callStatusRef.current !== 'ringing') return

                    if (socket?.connected) {
                        socket.emit('call:decline', () => { })
                    }

                    cleanupCall()
                    setCallError(
                        'No response from the other participant. The call was cancelled.'
                    )
                }, 30000)
            })
        } catch (error) {
            cleanupCall(true)
        }
    }


    const handleCancelCall = () => {
        if (!socket?.connected || callStatus !== 'ringing') return

        socket.emit('call:decline', (result) => {
            if (!result?.success) {
                setCallError(
                    result?.message || 'Unable to cancel the call.'
                )
                return
            }

            cleanupCall()
            setCallError('Call cancelled.')
        })
    }


    const handleVideoDragStart = (event) => {
        if (event.target.closest('button')) return

        event.preventDefault()

        const panel = videoPanelRef.current
        const workspace = workspaceAreaRef.current

        if (!panel || !workspace) return

        const panelRect = panel.getBoundingClientRect()
        const workspaceRect = workspace.getBoundingClientRect()

        videoDragRef.current = {
            startX: event.clientX,
            startY: event.clientY,
            startPosition: videoPanelPosition,
            startLeft: panelRect.left - workspaceRect.left,
            startTop: panelRect.top - workspaceRect.top,
        }

        event.currentTarget.setPointerCapture(event.pointerId)
    }

    const handleVideoDrag = (event) => {
        if (!videoDragRef.current) return

        const workspace = workspaceAreaRef.current
        const panel = videoPanelRef.current

        if (!workspace || !panel) return

        const drag = videoDragRef.current
        const workspaceRect = workspace.getBoundingClientRect()
        const panelRect = panel.getBoundingClientRect()

        const deltaX = event.clientX - drag.startX
        const deltaY = event.clientY - drag.startY

        const minX = -(workspaceRect.width - panelRect.width)
        const minY = -(workspaceRect.height - panelRect.height)

        setVideoPanelPosition({
            x: Math.max(minX, Math.min(0, drag.startPosition.x + deltaX)),
            y: Math.max(minY, Math.min(0, drag.startPosition.y + deltaY)),
        })
    }

    const handleVideoDragEnd = (event) => {
        videoDragRef.current = null

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }

    const handleCallEnded = ({ recipientId }) => {
        if (recipientId !== user.id) return

        cleanupCall()
        setCallError('The mentor ended the video call.')
    }

    const handleCallLeft = ({ recipientId }) => {
        if (recipientId !== user.id) return

        cleanupCall()
        setCallError('The other participant left the video call.')
    }

    // Accept an incoming video call
    const handleAcceptCall = async () => {
        if (!socket?.connected || !incomingCall) return

        setCallError('')

        try {
            await getLocalMedia()

            socket.emit('call:accept', (result) => {
                if (!result?.success) {
                    cleanupCall()
                    setCallError(
                        result?.message || 'Unable to accept the call.'
                    )
                    return
                }

                setIncomingCall(false)
                setCallStatus('connecting')
            })
        } catch (error) {
            cleanupCall(true)

            if (socket?.connected) {
                socket.emit('call:decline', () => { })
            }

            setIncomingCall(false)
            setCallStatus('idle')
        }
    }

    // Decline an incoming video call
    const handleDeclineCall = () => {
        if (!socket?.connected) return

        socket.emit('call:decline', (result) => {
            if (!result?.success) {
                setCallError(
                    result?.message || 'Unable to decline the call.'
                )
                return
            }

            cleanupCall()
        })
    }


    // Leave the call (Student)
    const handleLeaveCall = () => {
        if (!socket?.connected || role !== 'student') return

        socket.emit('call:leave', (result) => {
            if (!result?.success) {
                setCallError(
                    result?.message || 'Unable to leave the video call.'
                )
                return
            }

            cleanupCall()
            setCallError('You left the video call.')
        })
    }

    // End the call for both participants (Mentor)
    const handleEndCall = () => {
        if (!socket?.connected || role !== 'mentor') return

        socket.emit('call:end', (result) => {
            if (!result?.success) {
                setCallError(
                    result?.message || 'Unable to end the video call.'
                )
                return
            }

            cleanupCall()
            setCallError('You ended the video call.')
        })
    }

    // Toggle microphone
    const handleToggleMic = () => {
        const audioTracks = localStreamRef.current?.getAudioTracks() || []

        if (!audioTracks.length) return

        const nextMuted = !isMicMuted

        audioTracks.forEach((track) => {
            track.enabled = !nextMuted
        })

        setIsMicMuted(nextMuted)
    }

    // Toggle camera
    const handleToggleCamera = () => {
        const videoTracks = localStreamRef.current?.getVideoTracks() || []

        if (!videoTracks.length) return

        const nextCameraOff = !isCameraOff

        videoTracks.forEach((track) => {
            track.enabled = !nextCameraOff
        })

        setIsCameraOff(nextCameraOff)
    }

    // Listen for video call signaling events
    useEffect(() => {
        if (!socket || !user?.id) return

        // Receive an incoming call invitation
        const handleIncomingCall = ({ senderId, recipientId }) => {
            if (recipientId !== user.id || senderId === user.id) return
            if (callStatusRef.current !== 'idle') return

            setIncomingCall(true)
            setCallStatus('incoming')
            setCallError('')
            setVideoOpen(true)
            setChatOpen(false)
        }

        // The other participant accepted our invitation
        const handleCallAccepted = async ({ recipientId }) => {
            if (recipientId !== user.id) return

            if (callTimeoutRef.current) {
                clearTimeout(callTimeoutRef.current)
                callTimeoutRef.current = null
            }

            try {
                setCallStatus('connecting')

                const stream = await getLocalMedia()
                const peerConnection = createPeerConnection(stream)

                const offer = await peerConnection.createOffer()
                await peerConnection.setLocalDescription(offer)

                socket.emit('call:offer', { offer }, (result) => {
                    if (!result?.success) {
                        setCallError(
                            result?.message || 'Unable to start video connection.'
                        )
                    }
                })
            } catch (error) {
                console.error('Call initiation error:', error)
                cleanupCall()
                setCallError('Unable to start the video call. Check camera and microphone permissions.')
            }
        }

        // Receive a WebRTC offer from the caller
        const handleCallOffer = async ({ offer, recipientId }) => {
            if (recipientId !== user.id) return

            try {
                const stream = await getLocalMedia()
                const peerConnection = createPeerConnection(stream)

                await peerConnection.setRemoteDescription(
                    new RTCSessionDescription(offer)
                )

                await processPendingIceCandidates()

                const answer = await peerConnection.createAnswer()
                await peerConnection.setLocalDescription(answer)

                socket.emit('call:answer', { answer }, (result) => {
                    if (!result?.success) {
                        setCallError(
                            result?.message || 'Unable to send video call answer.'
                        )
                    }
                })

                setCallStatus('connecting')
            } catch (error) {
                console.error('Call offer handling error:', error)
                cleanupCall()
                setCallError('Unable to connect the incoming video call.')
            }
        }

        // Receive the WebRTC answer
        const handleCallAnswer = async ({ answer, recipientId }) => {
            if (recipientId !== user.id) return

            try {
                const peerConnection = peerConnectionRef.current

                if (!peerConnection) return

                await peerConnection.setRemoteDescription(
                    new RTCSessionDescription(answer)
                )

                await processPendingIceCandidates()
            } catch (error) {
                console.error('Call answer handling error:', error)
                setCallError('Unable to complete the video connection.')
            }
        }

        // Receive an ICE candidate from the other participant
        const handleRemoteIceCandidate = ({ candidate, recipientId }) => {
            if (recipientId !== user.id) return

            addRemoteIceCandidate(candidate)
        }

        // The other participant declined our call
        const handleCallDeclined = ({ recipientId }) => {
            if (recipientId !== user.id) return

            cleanupCall()
            setCallError('The other participant declined the video call.')
        }

        socket.on('call:request', handleIncomingCall)
        socket.on('call:accept', handleCallAccepted)
        socket.on('call:offer', handleCallOffer)
        socket.on('call:answer', handleCallAnswer)
        socket.on('call:ice-candidate', handleRemoteIceCandidate)
        socket.on('call:decline', handleCallDeclined)
        socket.on('call:end', handleCallEnded)
        socket.on('call:leave', handleCallLeft)

        return () => {
            socket.off('call:request', handleIncomingCall)
            socket.off('call:accept', handleCallAccepted)
            socket.off('call:offer', handleCallOffer)
            socket.off('call:answer', handleCallAnswer)
            socket.off('call:ice-candidate', handleRemoteIceCandidate)
            socket.off('call:decline', handleCallDeclined)
            socket.off('call:end', handleCallEnded)
            socket.off('call:leave', handleCallLeft)
        }
    }, [socket, user?.id])

    // Attach local and remote streams to their video elements
    useEffect(() => {
        if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStream || null

            if (localStream) {
                localVideoRef.current.play().catch(() => { })
            }
        }
    }, [localStream, videoOpen])

    useEffect(() => {
        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream || null

            if (remoteStream) {
                remoteVideoRef.current.play().catch(() => { })
            }
        }
    }, [remoteStream, videoOpen])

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

        const handleDisconnect = () => {
            setConnectionStatus('Disconnected')

            // End the video call if the workspace connection drops
            if (callStatusRef.current !== 'idle') {
                cleanupCall()

                setCallError(
                    'Your workspace connection was interrupted. The video call has ended.'
                )
            }
        }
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

            console.log('Workspace effect cleanup triggered:', {
                sessionId,
                socketConnected: socket.connected,
            })

            // Leave the workspace only if the socket is currently connected.
            // A disconnected socket has already left its server-side room.
            if (socket.connected) {
                socket.emit('workspace:leave')
            }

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

            {/* Session Context Strip */}
            <div className="flex min-h-[76px] flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] bg-[#F3F2EC] px-6 py-3">

                <div className="min-w-0">
                    {sessionDetailsLoading ? (
                        <p className="text-sm text-gray-500">
                            Loading session details...
                        </p>
                    ) : sessionDetailsError ? (
                        <p className="text-sm text-red-600">
                            {sessionDetailsError}
                        </p>
                    ) : sessionDetails ? (
                        <>
                            <h2 className="truncate text-base font-semibold text-[#173B46]">
                                {sessionDetails.title || 'Mentorship Session'}
                            </h2>

                            <p className="mt-1 truncate text-xs text-gray-500">
                                {sessionDetails.description || 'One-on-one mentorship workspace'}
                            </p>
                        </>
                    ) : (
                        <p className="text-sm text-gray-500">
                            Session information unavailable
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm">

                    <span className="rounded-full bg-[#DCE8E4] px-3 py-1.5 font-medium capitalize text-[#173B46]">
                        {role || 'Loading role'}
                    </span>

                    {!sessionDetailsLoading && sessionDetails && (
                        <div className="flex items-center gap-2 text-gray-600">
                            <Users size={16} />

                            <span>
                                With: <span className="font-medium text-[#173B46]">
                                    {sessionDetails.otherParticipantName || 'Participant'}
                                </span>
                            </span>
                        </div>
                    )}

                    {sessionDetails && (
                        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium capitalize text-gray-600">
                            {sessionDetails.status || 'Active'}
                        </span>
                    )}

                </div>
            </div>

            {/* Workspace Body */}
            <div
                ref={workspaceAreaRef}
                className="relative flex min-h-0 flex-1 overflow-hidden"
            >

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

                {/* Floating Video Call Panel */}
                {videoOpen && (
                    <div
                        ref={videoPanelRef}
                        style={{
                            transform: `translate(${videoPanelPosition.x}px, ${videoPanelPosition.y}px)`,
                        }}
                        className="absolute bottom-4 right-4 z-30 w-[min(370px,calc(100%-24px))] overflow-hidden rounded-xl border border-[#DCE8E4] bg-white shadow-2xl"
                    >
                        {/* Panel Header */}
                        <div
                            onPointerDown={handleVideoDragStart}
                            onPointerMove={handleVideoDrag}
                            onPointerUp={handleVideoDragEnd}
                            onPointerCancel={handleVideoDragEnd}
                            className="flex cursor-grab touch-none items-center justify-between border-b border-[#E1E6DF] bg-[#F8FAF8] px-3 py-3 active:cursor-grabbing"
                        >
                            <div>
                                <p className="text-sm font-semibold text-[#173B46]">
                                    Video chat
                                </p>
                                <p className="text-[10px] capitalize text-[#74817F]">
                                    {callStatus === 'idle'
                                        ? 'Ready to connect'
                                        : callStatus === 'incoming'
                                            ? 'Incoming call'
                                            : callStatus === 'ringing'
                                                ? 'Calling...'
                                                : callStatus}
                                </p>
                            </div>

                            <button
                                onClick={() => setVideoOpen(false)}
                                className="rounded-md p-1.5 text-[#74817F] hover:bg-[#E8F0EC] hover:text-[#173B46]"
                                aria-label="Minimize video panel"
                                title="Minimize panel"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        {/* Video Tiles */}
                        <div className="grid grid-cols-2 gap-2 p-3">
                            {/* Local Video */}
                            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[#173B46]">
                                {localStream ? (
                                    <video
                                        ref={localVideoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-white/70">
                                        <Users size={25} />
                                        <span className="text-[10px]">
                                            You
                                        </span>
                                    </div>
                                )}

                                <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-[10px] text-white">
                                    You
                                </span>

                                {isMicMuted && (
                                    <span className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white">
                                        <MicOff size={12} />
                                    </span>
                                )}
                            </div>

                            {/* Remote Video */}
                            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[#E8F0EC]">
                                {remoteStream ? (
                                    <video
                                        ref={remoteVideoRef}
                                        autoPlay
                                        playsInline
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-[#74817F]">
                                        <Users size={25} />
                                        <span className="text-[10px]">
                                            {role === 'mentor' ? 'Student' : 'Mentor'}
                                        </span>
                                    </div>
                                )}

                                <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-[10px] text-white">
                                    {role === 'mentor' ? 'Student' : 'Mentor'}
                                </span>
                            </div>
                        </div>

                        {/* Incoming Call */}
                        {incomingCall && (
                            <div className="mx-3 mb-3 rounded-lg bg-[#E8F0EC] p-3 text-center">
                                <p className="mb-3 text-xs font-semibold text-[#173B46]">
                                    Incoming video call
                                </p>

                                <div className="flex justify-center gap-2">
                                    <button
                                        onClick={handleAcceptCall}
                                        className="flex items-center gap-2 rounded-lg bg-[#347C80] px-4 py-2 text-xs font-semibold text-white hover:bg-[#28666A]"
                                    >
                                        <Phone size={14} />
                                        Accept
                                    </button>

                                    <button
                                        onClick={handleDeclineCall}
                                        className="flex items-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-200"
                                    >
                                        <PhoneOff size={14} />
                                        Decline
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Start / Cancel Call */}
                        {callStatus === 'idle' && !incomingCall && (
                            <div className="px-3 pb-3">
                                <button
                                    onClick={handleStartCall}
                                    disabled={connectionStatus !== 'Connected'}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#347C80] py-2.5 text-xs font-semibold text-white transition hover:bg-[#28666A] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Phone size={15} />
                                    Start video call
                                </button>
                            </div>
                        )}

                        {callStatus === 'ringing' && (
                            <div className="px-3 pb-3 text-center">
                                <p className="mb-2 text-xs text-[#74817F]">
                                    Waiting for the other participant...
                                </p>

                                <button
                                    onClick={handleCancelCall}
                                    className="rounded-lg bg-red-100 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-200"
                                >
                                    Cancel call
                                </button>
                            </div>
                        )}

                        {/* Active Call Controls */}
                        {(callStatus === 'connecting' || callStatus === 'connected') && (
                            <div className="border-t border-[#E1E6DF] p-3">
                                <p className="mb-3 text-center text-[10px] text-[#74817F]">
                                    {callStatus === 'connected'
                                        ? 'Video call connected'
                                        : 'Establishing connection...'}
                                </p>

                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        onClick={handleToggleMic}
                                        disabled={!localStream}
                                        title={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
                                        className={`rounded-full p-3 transition ${isMicMuted
                                            ? 'bg-red-100 text-red-600'
                                            : 'bg-[#E8F0EC] text-[#347C80]'
                                            } disabled:opacity-50`}
                                    >
                                        {isMicMuted
                                            ? <MicOff size={17} />
                                            : <Mic size={17} />}
                                    </button>

                                    <button
                                        onClick={handleToggleCamera}
                                        disabled={!localStream}
                                        title={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
                                        className={`rounded-full p-3 transition ${isCameraOff
                                            ? 'bg-red-100 text-red-600'
                                            : 'bg-[#E8F0EC] text-[#347C80]'
                                            } disabled:opacity-50`}
                                    >
                                        {isCameraOff
                                            ? <VideoOff size={17} />
                                            : <Video size={17} />}
                                    </button>

                                    {role === 'mentor' ? (
                                        <button
                                            onClick={handleEndCall}
                                            title="End call for both"
                                            className="rounded-full bg-red-500 p-3 text-white transition hover:bg-red-600"
                                        >
                                            <PhoneOff size={17} />
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleLeaveCall}
                                            title="Leave call"
                                            className="rounded-full bg-red-500 p-3 text-white transition hover:bg-red-600"
                                        >
                                            <PhoneOff size={17} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Call Errors */}
                        {callError && (
                            <div className="mx-3 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[10px] text-red-600">
                                {callError}
                            </div>
                        )}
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
