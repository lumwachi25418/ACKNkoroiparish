import { ArrowUpRight, Clock3, MapPin, Navigation, UsersRound } from "lucide-react";
import churchPhoto from "../Images/churchphoto.jpeg";
import "./Contact.css";

const services = [
    { name: "English service", time: "8:30 – 10:30 AM" },
    { name: "Kiswahili service", time: "10:30 AM – 12:30 PM" },
    { name: "Youth service", time: "9:30 – 10:30 AM" },
    { name: "Sunday school", time: "From 9:30 AM" },
];

function Contact() {
    return (
        <div className="contact-page">
            <section className="contact-hero">
                <div className="contact-hero__copy">
                    <p className="contact-eyebrow">ACK Nkoroi Parish · Diocese of Mount Kenya South</p>
                    <h1>Come as you are.<br /><span>There’s a place for you.</span></h1>
                    <p className="contact-hero__intro">
                        Whether you’re planning your first visit or looking for a church community,
                        we’d be glad to welcome you.
                    </p>
                    <a
                        className="contact-button"
                        href="https://www.google.com/maps/search/?api=1&query= St.Peter's Church+Nkoroi+Parish"
                        target="_blank"
                        rel="noreferrer"
                    >
                        <Navigation size={17} aria-hidden="true" />
                        Find us on the map
                        <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                </div>
                <figure className="contact-hero__image">
                    <img src={churchPhoto} alt="The church building at ACK Nkoroi Parish" />
                    <figcaption><span>Our church</span><span>Nkoroi Parish</span></figcaption>
                </figure>
                <span className="contact-hero__index" aria-hidden="true">01 / WELCOME</span>
            </section>

            <section className="contact-details" aria-label="Visit and worship information">
                <div className="contact-visit">
                    <p className="contact-eyebrow">We’d love to meet you</p>
                    <h2>Your next Sunday<br />starts here.</h2>
                    <p className="contact-visit__body">
                        Join us for worship, fellowship, and a warm welcome. Our parish is part
                        of the Diocese of Mount Kenya South.
                    </p>
                    <div className="contact-location">
                        <span className="contact-icon"><MapPin size={20} aria-hidden="true" /></span>
                        <div>
                            <h3>Find the parish</h3>
                            <p>St.Peter's Church Nkoroi Parish<br />Diocese of Mount Kenya South</p>
                            <a
                                href="https://www.google.com/maps/search/?api=1&query=ACK+Nkoroi+Parish"
                                target="_blank"
                                rel="noreferrer"
                            >
                                Get directions <ArrowUpRight size={14} aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="contact-worship">
                    <div className="contact-worship__heading">
                        <span className="contact-icon"><Clock3 size={20} aria-hidden="true" /></span>
                        <div>
                            <p className="contact-eyebrow">Every Sunday</p>
                            <h2>Worship with us</h2>
                        </div>
                    </div>
                    <ul className="contact-service-list">
                        {services.map((service) => (
                            <li key={service.name}>
                                <span>{service.name}</span>
                                <span>{service.time}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="contact-welcome">
                        <UsersRound size={18} aria-hidden="true" />
                        <p>Everyone is welcome. Come as you are.</p>
                    </div>
                </div>
            </section>

            <section className="contact-bottom" aria-label="Get in touch">
                <span className="contact-bottom__mark" aria-hidden="true">A</span>
                <div>
                    <p className="contact-eyebrow">Faith · Fellowship · Service</p>
                    <h2>We look forward to seeing you.</h2>
                </div>
                <a
                    href="https://www.google.com/maps/search/?api=1&query=ACK+Nkoroi+Parish"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open ACK Nkoroi Parish in Google Maps"
                >
                    <ArrowUpRight size={21} aria-hidden="true" />
                </a>
            </section>
        </div>
    );
}

export default Contact;