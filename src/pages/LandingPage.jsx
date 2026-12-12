import { Link } from 'react-router-dom'
import {
    ArrowRight,
    BookOpen,
    Code2,
    GraduationCap,
    Users,
    Video,
    CheckCircle2,
    Sparkles,
    MessageCircle,
    Target,
    Lightbulb,
} from 'lucide-react'

const features = [
    {
        icon: Users,
        title: 'Personalized Mentorship',
        description:
            'Connect one-on-one with experienced mentors who guide you through your learning journey.',
    },
    {
        icon: Code2,
        title: 'Collaborative Coding',
        description:
            'Work together in a shared coding workspace with real-time code synchronization.',
    },
    {
        icon: Target,
        title: 'Learn by Building',
        description:
            'Turn concepts into practical skills through guided sessions and hands-on problem solving.',
    },
]

const steps = [
    {
        number: '01',
        title: 'Create your account',
        description: 'Join MENTORCONNECT as a student or a mentor.',
    },
    {
        number: '02',
        title: 'Connect through a session',
        description: 'Create a mentorship session or join one using a session code.',
    },
    {
        number: '03',
        title: 'Learn together',
        description: 'Discuss ideas, write code and grow through collaboration.',
    },
]

function LandingPage() {
    return (
        <div className="min-h-screen bg-[#F3F2EC] text-[#273C40]">
            {/* Navigation */}
            <header className="sticky top-0 z-50 border-b border-[#E1E6DF] bg-[#F3F2EC]/95 backdrop-blur-md">
                <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#173B46] text-white">
                            <Users size={21} />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-[#173B46]">
                            MENTORCONNECT
                        </span>
                    </Link>

                    <div className="hidden items-center gap-8 md:flex">
                        <a href="#features" className="text-sm font-medium text-[#647572] transition hover:text-[#173B46]">
                            Features
                        </a>
                        <a href="#how-it-works" className="text-sm font-medium text-[#647572] transition hover:text-[#173B46]">
                            How it works
                        </a>
                        <a href="#community" className="text-sm font-medium text-[#647572] transition hover:text-[#173B46]">
                            Who it's for
                        </a>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-[#173B46] transition hover:bg-[#E8F0EC] sm:block"
                        >
                            Log in
                        </Link>
                        <Link
                            to="/register"
                            className="flex items-center gap-2 rounded-lg bg-[#173B46] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#24515C]"
                        >
                            Get Started <ArrowRight size={16} />
                        </Link>
                    </div>
                </nav>
            </header>

            {/* Hero */}
            <main>
                <section className="relative overflow-hidden bg-[#173B46]">
                    <div className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#347C80]/20 blur-3xl" />

                    <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:py-32 lg:grid-cols-2 lg:px-10">
                        <div>
                            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#E5A36B]/30 bg-[#E5A36B]/10 px-4 py-2 text-sm font-medium text-[#F2BD91]">
                                <Sparkles size={15} />
                                A better way to learn together
                            </div>

                            <h1 className="max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight text-[#F3F2EC] md:text-6xl">
                                Learn Together.
                                <span className="block text-[#E5A36B]">Build Together.</span>
                                Grow Together.
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-[#D0DDDA] md:text-lg">
                                Your journey deserves more than tutorials. Connect with
                                mentors, exchange ideas and build real skills through
                                meaningful one-on-one learning experiences.
                            </p>

                            <div className="mt-9 flex flex-wrap gap-4">
                                <Link
                                    to="/register"
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#E5A36B] px-7 py-3.5 font-semibold text-[#173B46] shadow-lg transition hover:bg-[#F0B987]"
                                >
                                    Start Your Journey <ArrowRight size={18} />
                                </Link>
                                <a
                                    href="#features"
                                    className="rounded-xl border border-white/25 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
                                >
                                    Explore Platform
                                </a>
                            </div>

                            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-[#D0DDDA]">
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-[#E5A36B]" />
                                    One-on-one learning
                                </span>
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-[#E5A36B]" />
                                    Real-time collaboration
                                </span>
                            </div>
                        </div>

                        {/* Hero visual */}
                        <div className="relative mx-auto w-full max-w-lg">
                            <div className="absolute -inset-5 rounded-[2rem] bg-[#347C80]/20 blur-2xl" />

                            <div className="relative rounded-3xl border border-white/15 bg-[#F3F2EC] p-5 shadow-2xl sm:p-7">
                                <div className="flex items-center justify-between border-b border-[#DFE5DE] pb-5">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#74817F]">
                                            Your learning space
                                        </p>
                                        <h3 className="mt-1 text-lg font-bold text-[#173B46]">
                                            Grow with guidance.
                                        </h3>
                                    </div>
                                    <div className="rounded-xl bg-[#E8F0EC] p-3 text-[#347C80]">
                                        <GraduationCap size={25} />
                                    </div>
                                </div>

                                <div className="mt-6 space-y-4">
                                    <div className="rounded-2xl border border-[#E1E6DF] bg-white p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F0EC] text-[#347C80]">
                                                <BookOpen size={21} />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-[#273C40]">
                                                    Guided learning
                                                </p>
                                                <p className="text-xs text-[#74817F]">
                                                    Learn at your own pace
                                                </p>
                                            </div>
                                            <span className="ml-auto rounded-full bg-[#E8F0EC] px-3 py-1 text-xs font-semibold text-[#347C80]">
                                                Learn
                                            </span>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-[#E1E6DF] bg-white p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F9EBDD] text-[#B77842]">
                                                <Code2 size={21} />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-[#273C40]">
                                                    Shared workspace
                                                </p>
                                                <p className="text-xs text-[#74817F]">
                                                    Create and collaborate
                                                </p>
                                            </div>
                                            <span className="ml-auto rounded-full bg-[#F9EBDD] px-3 py-1 text-xs font-semibold text-[#A96D3C]">
                                                Build
                                            </span>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl bg-[#173B46] p-5 text-white">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#E5A36B]">
                                                <MessageCircle size={20} />
                                            </div>
                                            <div>
                                                <p className="font-semibold">Meaningful connections</p>
                                                <p className="mt-1 text-xs text-[#C6D6D2]">
                                                    Every question is a step forward.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-[#74817F]">
                                    <span className="h-2 w-2 rounded-full bg-[#347C80]" />
                                    Learn. Collaborate. Achieve.
                                </div>
                            </div>

                            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl sm:flex">
                                <div className="rounded-xl bg-[#F9EBDD] p-2 text-[#B77842]">
                                    <Lightbulb size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-[#173B46]">Keep growing</p>
                                    <p className="text-[11px] text-[#74817F]">One session at a time</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24 lg:px-10">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#347C80]">
                            What makes us different
                        </p>
                        <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#173B46] md:text-4xl">
                            More than learning. It's learning together.
                        </h2>
                        <p className="mt-4 leading-7 text-[#74817F]">
                            Everything you need to turn questions into understanding and
                            ideas into practical skills.
                        </p>
                    </div>

                    <div className="mt-14 grid gap-6 md:grid-cols-3">
                        {features.map((feature) => {
                            const Icon = feature.icon

                            return (
                                <div
                                    key={feature.title}
className="rounded-2xl border border-[#E1E6DF] bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#347C80] hover:shadow-xl"                                >
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F0EC] text-[#347C80]">
                                        <Icon size={24} />
                                    </div>
                                    <h3 className="mt-6 text-lg font-bold text-[#173B46]">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-[#74817F]">
                                        {feature.description}
                                    </p>
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* Community */}
                <section id="community" className="scroll-mt-24 bg-[#E8F0EC] py-24">
                    <div className="mx-auto max-w-7xl px-6 lg:px-10">
                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#347C80]">
                                One platform, two journeys
                            </p>
                            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#173B46] md:text-4xl">
                                There's a place for you here.
                            </h2>
                            <p className="mt-4 leading-7 text-[#74817F]">
                                Whether you're sharing knowledge or gaining it, MENTORCONNECT
                                brings people together to make learning meaningful.
                            </p>
                        </div>

                        <div className="mt-14 grid gap-7 md:grid-cols-2">
                            <div className="rounded-3xl bg-[#173B46] p-8 text-white md:p-10">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#E5A36B]">
                                    <GraduationCap size={29} />
                                </div>
                                <p className="mt-7 text-sm font-semibold uppercase tracking-widest text-[#E5A36B]">
                                    For Mentors
                                </p>
                                <h3 className="mt-3 text-2xl font-bold">
                                    Share what you know. Shape what comes next.
                                </h3>
                                <p className="mt-4 leading-7 text-[#D0DDDA]">
                                    Create mentorship sessions, connect with learners and guide
                                    them through concepts using a shared coding workspace.
                                </p>
                                <Link
                                    to="/register"
                                    className="mt-8 inline-flex items-center gap-2 font-semibold text-[#E5A36B] hover:gap-3"
                                >
                                    Become a Mentor <ArrowRight size={17} />
                                </Link>
                            </div>

                            <div className="rounded-3xl border border-[#D8E3DB] bg-white p-8 md:p-10">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9EBDD] text-[#B77842]">
                                    <BookOpen size={29} />
                                </div>
                                <p className="mt-7 text-sm font-semibold uppercase tracking-widest text-[#B77842]">
                                    For Students
                                </p>
                                <h3 className="mt-3 text-2xl font-bold text-[#173B46]">
                                    Ask questions. Build confidence. Grow.
                                </h3>
                                <p className="mt-4 leading-7 text-[#74817F]">
                                    Join sessions with mentors, get personalized guidance and
                                    practice your skills through real-time collaboration.
                                </p>
                                <Link
                                    to="/register"
                                    className="mt-8 inline-flex items-center gap-2 font-semibold text-[#347C80] hover:gap-3"
                                >
                                    Start Learning <ArrowRight size={17} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24 lg:px-10">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#347C80]">
                            Simple by design
                        </p>
                        <h2 className="mt-4 text-3xl font-bold text-[#173B46] md:text-4xl">
                            Your journey starts in three steps.
                        </h2>
                    </div>

                    <div className="mt-14 grid gap-10 md:grid-cols-3">
                        {steps.map((step) => (
                            <div key={step.number} className="relative text-center">
                                <span className="text-5xl font-bold text-[#D6E4DD]">
                                    {step.number}
                                </span>
                                <h3 className="mt-4 text-lg font-bold text-[#173B46]">
                                    {step.title}
                                </h3>
                                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#74817F]">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Final CTA */}
                <section className="px-6 pb-24 lg:px-10">
                    <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#173B46] px-7 py-16 text-center md:px-16">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#E5A36B]">
                            <Video size={24} />
                        </div>
                        <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold text-[#F3F2EC] md:text-4xl">
                            Great things happen when we learn together.
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl leading-7 text-[#D0DDDA]">
                            Take the next step in your learning journey. Find guidance,
                            share knowledge and create something meaningful.
                        </p>
                        <Link
                            to="/register"
                            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#E5A36B] px-7 py-3.5 font-semibold text-[#173B46] transition hover:bg-[#F0B987]"
                        >
                            Join MENTORCONNECT <ArrowRight size={18} />
                        </Link>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#E1E6DF] bg-[#F3F2EC]">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row lg:px-10">

                    <p className="text-center text-xs text-[#74817F]">
                        Designed & Developed by{' '}
                        <span className="font-semibold text-[#173B46]">
                            Ishita Verma
                        </span>
                    </p>

                    <p className="text-center text-xs text-[#74817F]">
                        © {new Date().getFullYear()} MENTORCONNECT. All rights reserved.
                    </p>

                    <div className="flex items-center gap-5 text-sm font-medium text-[#647572]">
                        <Link to="/login" className="hover:text-[#173B46]">
                            Log in
                        </Link>
                        <Link to="/register" className="hover:text-[#173B46]">
                            Register
                        </Link>
                    </div>
                </div>
            </footer>

        </div>
    )
}

export default LandingPage
