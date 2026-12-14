import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, User, Sparkles } from 'lucide-react'

function ChatPanel({
    messages = [],
    currentUserId,
    onSendMessage,
    disabled = false,
    className = 'h-[390px]',
}) {
    const [message, setMessage] = useState('')
    const messagesEndRef = useRef(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
        })
    }, [messages])

    const handleSubmit = (event) => {
        event.preventDefault()

        const trimmedMessage = message.trim()

        if (!trimmedMessage || disabled) return

        onSendMessage?.(trimmedMessage)
        setMessage('')
    }

    const formatTime = (date) => {
        if (!date) return ''

        return new Date(date).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    return (
        <section
            className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#D5E2DC] bg-white shadow-[0_8px_30px_rgba(23,59,70,0.10)] ${className}`}
        >
            {/* Chat Header */}
            <div className="relative shrink-0 overflow-hidden bg-[#173B46] px-4 py-4">
                <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-[#347C80]/20 to-transparent" />

                <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-white/15 bg-white/10 p-2.5">
                            <MessageCircle
                                size={20}
                                className="text-[#9AD5CB]"
                            />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold tracking-wide text-white">
                                Session Chat
                            </h3>

                            <p className="mt-0.5 text-xs text-[#C4D8D5]">
                                Your live collaboration space
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full border border-[#8DCFC0]/20 bg-[#347C80]/25 px-3 py-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#8ED7B5]" />
                        <span className="text-[10px] font-semibold tracking-wider text-[#D4EEE5]">
                            LIVE
                        </span>
                    </div>
                </div>
            </div>

            {/* Accent Divider */}
            <div className="h-[3px] shrink-0 bg-gradient-to-r from-[#347C80] via-[#8ABDB0] to-[#E5A36B]" />

            {/* Messages */}
            <div className="flex-1 space-y-5 overflow-y-auto bg-[#F6F7F3] p-4">
                {messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                        <div className="mb-4 rounded-2xl border border-[#DCE9E2] bg-white p-4 shadow-sm">
                            <MessageCircle
                                size={26}
                                className="text-[#347C80]"
                            />
                        </div>

                        <div className="flex items-center gap-1.5">
                            <Sparkles
                                size={13}
                                className="text-[#E5A36B]"
                            />
                            <p className="text-sm font-semibold text-[#173B46]">
                                Your conversation starts here
                            </p>
                        </div>

                        <p className="mt-2 max-w-[220px] text-xs leading-relaxed text-[#74817F]">
                            Share ideas, ask questions and collaborate with your session partner.
                        </p>
                    </div>
                ) : (
                    messages.map((item) => {
                        const isOwnMessage =
                            item.sender_id === currentUserId

                        if (item.message_type === 'system') {
                            return (
                                <div
                                    key={item.id}
                                    className="flex justify-center"
                                >
                                    <span className="rounded-full border border-[#DCE8E1] bg-white px-3 py-1.5 text-[10px] text-[#74817F] shadow-sm">
                                        {item.content}
                                    </span>
                                </div>
                            )
                        }

                        return (
                            <div
                                key={item.id}
                                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className="max-w-[85%]">
                                    <div
                                        className={`mb-1.5 flex items-center gap-1.5 text-[10px] text-[#87938F] ${
                                            isOwnMessage ? 'justify-end' : ''
                                        }`}
                                    >
                                        {!isOwnMessage && (
                                            <User size={11} />
                                        )}

                                        <span>
                                            {isOwnMessage ? 'You' : 'Session partner'}
                                        </span>

                                        <span>·</span>

                                        <span>
                                            {formatTime(item.created_at)}
                                        </span>
                                    </div>

                                    <div
                                        className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                                            isOwnMessage
                                                ? 'rounded-tr-sm border border-[#173B46] bg-[#173B46] text-white'
                                                : 'rounded-tl-sm border border-[#DFE8E2] bg-white text-[#273C40]'
                                        }`}
                                    >
                                        {item.content}
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Message Composer */}
            <form
                onSubmit={handleSubmit}
                className="flex shrink-0 items-center gap-2.5 border-t border-[#E5EBE6] bg-white p-3.5"
            >
                <input
                    type="text"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Message your session partner..."
                    maxLength={5000}
                    disabled={disabled}
                    className="min-w-0 flex-1 rounded-xl border border-[#DCE5DF] bg-[#F8F9F6] px-4 py-3 text-sm text-[#273C40] outline-none transition placeholder:text-[#9AA7A2] focus:border-[#347C80] focus:bg-white focus:ring-2 focus:ring-[#347C80]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                    type="submit"
                    disabled={!message.trim() || disabled}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#347C80] text-white shadow-sm transition hover:bg-[#173B46] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Send size={17} />
                </button>
            </form>
        </section>
    )
}

export default ChatPanel
