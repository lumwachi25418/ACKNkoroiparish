import { ArrowDown, ArrowUpRight, Heart, Music2, Sparkles, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import churchPhoto from "../../Images/churchphoto.jpeg";
import choirOne from "../../Images/choir1.jpeg";
import choirTwo from "../../Images/choir2.jpeg";
import choirThree from "../../Images/choir3.jpeg";
import congregationPhoto from "../../Images/congregation.jpeg";
import confirmationPhoto from "../../Images/confirmation1.jpeg";
import evangelistPhoto from "../../Images/evangelist1.jpeg";
import kamaPhoto from "../../Images/kama1.jpeg";
import mothersPhoto from "../../Images/mothers.jpeg";
import minaePhoto from "../../Images/minae.jpeg";
import youthVideo from "../../Images/youthvideo.mp4";

const moments = [
    { image: confirmationPhoto, alt: "Young people gathered for a confirmation celebration", label: "Confirmation day", size: "md:col-span-2 md:row-span-2" },
    { image: congregationPhoto, alt: "Parish members gathered inside the church", label: "Together in worship" },
    { image: choirTwo, alt: "Parish choir singing together", label: "Parish choir" },
    { image: evangelistPhoto, alt: "Parish members sharing a moment after worship", label: "Faith in community" },
    { image: choirThree, alt: "Choir members gathered in the church", label: "Our church family" },
    { image: minaePhoto, alt: "A parish member being welcomed by church leaders", label: "A day to remember" },
    { image: mothersPhoto, alt: "Mothers Union members gathered at the parish", label: "Parish fellowship" },
    { image: kamaPhoto, alt: "Church members gathered for a service", label: "Serving together" },
    { image: choirOne, alt: "Church choir members standing together", label: "Making a joyful noise" },
];

function Youth() {
    return (
        <div className="overflow-hidden bg-[#fbfaf5] text-slate-900">
            <section className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-emerald-950 text-white sm:min-h-[690px]">
                <img
                    src={confirmationPhoto}
                    alt="Young people and parish members celebrating confirmation"
                    className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-emerald-950 via-emerald-950/85 to-emerald-950/25" />
                <div className="mx-auto w-full max-w-7xl px-6 py-24 sm:px-10 lg:px-12">
                    <div className="max-w-3xl">
                        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-emerald-950/45 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
                            ACK Nkoroi Parish · Youth Ministry
                        </p>
                        <h1 className="font-serif text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
                            Chosen Generation.
                            <span className="mt-2 block text-amber-300">Made for more.</span>
                        </h1>
                        <p className="mt-7 max-w-xl text-lg leading-8 text-white/85 sm:text-xl">
                            Find your people, grow your faith, and bring your gifts. There is room for you here, just as you are.
                        </p>
                        <div className="mt-9 flex flex-wrap items-center gap-4">
                            <Link
                                to="/contact"
                                className="inline-flex items-center gap-3 rounded-full bg-amber-300 px-6 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                Come join us <ArrowUpRight size={18} aria-hidden="true" />
                            </Link>
                            <a
                                href="#moments"
                                className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-white transition hover:text-amber-200"
                            >
                                See parish moments <ArrowDown size={16} aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                    <p className="mt-16 border-l-2 border-amber-300 pl-4 text-sm leading-6 text-white/80">
                        Youth service every Sunday<br />
                        <span className="font-semibold text-white">9:30–10:30 AM</span>
                    </p>
                </div>
                <span className="absolute bottom-8 right-8 hidden font-serif text-8xl text-white/15 lg:block" aria-hidden="true">Y</span>
            </section>

            <section className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
                <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-800">Faith · Friendship · Purpose</p>
                        <h2 className="mt-4 max-w-xl font-serif text-4xl font-bold leading-tight text-emerald-950 sm:text-5xl">
                            A place to belong, and space to become.
                        </h2>
                    </div>
                    <p className="max-w-2xl text-lg leading-8 text-slate-600 lg:justify-self-end">
                        Being young comes with big questions, new ideas, and plenty of possibility. We come together to worship, encourage one another, and put our faith into action.
                    </p>
                </div>

                <div className="mt-14 grid gap-8 border-t border-emerald-950/15 pt-8 sm:grid-cols-3 sm:gap-10">
                    <article>
                        <Music2 className="text-emerald-800" size={27} strokeWidth={1.8} aria-hidden="true" />
                        <h3 className="mt-5 text-xl font-bold text-emerald-950">Worship</h3>
                        <p className="mt-2 leading-7 text-slate-600">Bring your voice, your questions, and your whole self into worship.</p>
                    </article>
                    <article>
                        <UsersRound className="text-amber-700" size={27} strokeWidth={1.8} aria-hidden="true" />
                        <h3 className="mt-5 text-xl font-bold text-emerald-950">Friendship</h3>
                        <p className="mt-2 leading-7 text-slate-600">Meet people who will walk with you through every season.</p>
                    </article>
                    <article>
                        <Heart className="text-rose-700" size={27} strokeWidth={1.8} aria-hidden="true" />
                        <h3 className="mt-5 text-xl font-bold text-emerald-950">Purpose</h3>
                        <p className="mt-2 leading-7 text-slate-600">Use your gifts to care for our church and the wider community.</p>
                    </article>
                </div>
            </section>

            <section className="bg-emerald-950 px-6 py-20 text-white sm:px-10 lg:px-12 lg:py-24" aria-labelledby="worship-video-title">
                <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-16">
                    <div>
                        <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
                            <Sparkles size={16} aria-hidden="true" /> Take a moment
                        </p>
                        <h2 id="worship-video-title" className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
                            Let the music lift you.
                        </h2>
                        <p className="mt-5 max-w-lg text-lg leading-8 text-white/75">
                            Pause, listen, and make a little room for worship in your day.
                        </p>
                    </div>
                    <div className="overflow-hidden rounded-lg bg-black shadow-2xl shadow-black/30 ring-1 ring-white/15">
                        <video
                            className="aspect-video w-full"
                            controls
                            playsInline
                            preload="metadata"
                            aria-label="Youth ministry video at ACK Nkoroi Parish"
                        >
                            <source src={youthVideo} type="video/mp4" />
                            Your browser does not support HTML video.
                        </video>
                    </div>
                </div>
            </section>

            <section id="moments" className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-800">A life shared</p>
                        <h2 className="mt-3 font-serif text-4xl font-bold text-emerald-950 sm:text-5xl">Moments from our parish</h2>
                    </div>
                    <p className="max-w-md leading-7 text-slate-600">A few glimpses of the people, worship, and celebrations that make our church family.</p>
                </div>
                <div className="grid auto-rows-[190px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 md:grid-cols-4">
                    {moments.map((moment) => (
                        <figure key={moment.label} className={`group relative min-h-0 overflow-hidden rounded-md bg-emerald-900 ${moment.size ?? ""}`}>
                            <img
                                src={moment.image}
                                alt={moment.alt}
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <figcaption className="absolute bottom-0 left-0 p-4 text-sm font-semibold text-white sm:p-5">{moment.label}</figcaption>
                        </figure>
                    ))}
                    <figure className="group relative min-h-0 overflow-hidden rounded-md bg-emerald-900">
                        <img
                            src={churchPhoto}
                            alt="The ACK Nkoroi Parish church building"
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <figcaption className="absolute bottom-0 left-0 p-4 text-sm font-semibold text-white sm:p-5">Your place to belong</figcaption>
                    </figure>
                </div>
            </section>

            <section className="bg-amber-300 px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 md:flex-row md:items-center">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-950/70">Your people are here</p>
                        <h2 className="mt-3 max-w-2xl font-serif text-4xl font-bold leading-tight text-emerald-950 sm:text-5xl">Come as you are. There’s a place for you.</h2>
                    </div>
                    <Link
                        to="/contact"
                        className="inline-flex shrink-0 items-center gap-3 rounded-full bg-emerald-950 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-950"
                    >
                        Plan your visit <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default Youth;