import type { Metadata } from "next";
import Image from "next/image";
import { bookingUrl } from "./components/PrivateSessions";
import EnquiryComposer from "./components/EnquiryComposer";
import jessImage from "../public/earth-school-jess.webp";
import styles from "./client-home.module.css";

export const metadata: Metadata = {
  title: "Weddings, Psychic Readings & Island Roots Homestead | Jess Good Vibes Only",
  description: "Meet Rev. Dr. Jess in Charlottetown, PEI. Explore personal wedding ceremonies, Island Roots Homestead experiences and 45-minute psychic readings online. Enquire about a ceremony or book a reading.",
  alternates: { canonical: "https://jessgoodvibesonly.vercel.app/" },
};

const weddingEmail = "mailto:jessgoodvibesonly@gmail.com?subject=Wedding%20ceremony%20enquiry&body=Hi%20Jess%2C%0A%0AOur%20names%3A%0APreferred%20date%3A%0AGuest%20count%3A%0ACeremony%20location%20or%20The%20Brighton%20House%3A%0AWhat%20we%20have%20in%20mind%3A%0A";

export default function Home() {
  return <div className={styles.page}>
    <a className={styles.skip} href="#main">Skip to content</a>
    <header className={styles.header}>
      <a className={styles.brand} href="/" aria-label="Jess Good Vibes Only home"><img src="/peace-iridescent.svg" width="38" height="38" alt="" /><span>Jess <span>Good Vibes</span> Only</span></a>
      <nav aria-label="Main navigation"><a href="#weddings">Weddings</a><a href="#homestead">Island Roots</a><a href="#readings">Psychic readings</a><a className={styles.smallButton} href={bookingUrl} target="_blank" rel="noopener noreferrer">Book a reading</a></nav>
    </header>
    <main id="main">
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>CHARLOTTETOWN, PEI · ONLINE WORLDWIDE</p>
          <p className={styles.signature}>Hi, I’m Jess ☮️</p>
          <h1 id="hero-title">Your story.<br />Your next chapter.<br /><span>Your kind of magic.</span></h1>
          <p className={styles.lede}>Personal ceremonies, psychic readings and meaningful experiences at Island Roots Homestead. Come as you are. Let’s create something that feels like you.</p>
          <div className={styles.actions}><a className={styles.primary} href="#work-with-jess">Find your experience</a><a className={styles.textLink} href="#enquire">Talk to Jess</a></div>
          <p className={styles.heroDetails}>Rev. Dr. Jess Simmonds · Interfaith minister · Author · Intuitive</p>
        </div>
        <div className={styles.portrait}><Image src={jessImage} alt="Jess Simmonds surrounded by her colourful original artwork" priority sizes="(max-width: 760px) 100vw, 45vw" /><div className={styles.portraitLabel}>A little intuition.<br /><strong>A lot of heart.</strong></div></div>
      </section>
      <section id="work-with-jess" className={styles.offerings} aria-labelledby="offerings-title">
        <span id="book-experiences" /><p className={styles.eyebrow}>LET’S MAKE IT PERSONAL</p><h2 id="offerings-title">What brings you here?</h2>
        <div className={styles.offerGrid}>
          <a className={styles.offer} href="#weddings"><span className={styles.offerTag}>LOVE & CONNECTION</span><h3>Weddings<br />& ceremonies</h3><p>A celebration shaped around your story, your people and what matters to you.</p><span className={styles.offerAction}>Plan your ceremony</span></a>
          <a className={styles.offer} href="#readings"><span className={styles.offerTag}>INTUITION & PERSPECTIVE</span><h3>Psychic readings<br />with Jess</h3><p>Bring your questions about relationships, life changes or what comes next.</p><span className={styles.offerAction}>45 minutes · CA$111</span></a>
          <a className={styles.offer} href="#homestead"><span className={styles.offerTag}>GATHER & EXPLORE</span><h3>Island Roots<br />Homestead</h3><p>A personal setting in Charlottetown for intimate ceremonies and experiences.</p><span className={styles.offerAction}>Explore Island Roots</span></a>
        </div>
      </section>
      <section id="weddings" className={styles.split} aria-labelledby="weddings-title">
        <div className={styles.loveArtwork}><Image src="/art/jess-heart-of-colour.jpg" alt="Jess’s original anatomical heart artwork in bright colours" fill sizes="(max-width:760px) 100vw, 40vw" /><span>Original art by Jess</span></div>
        <div className={styles.serviceCopy}><p className={styles.eyebrow}>WEDDINGS & CEREMONIES · PRINCE EDWARD ISLAND</p><h2 id="weddings-title">Vows that sound<br /><span>like you.</span></h2><p>A simple “I do.” A spiritual celebration. A ceremony that brings different traditions together. Let’s begin with your story and make room for the things you love.</p><ul className={styles.points}><li>Personal ceremony wording and vows</li><li>Spiritual, secular and interfaith celebrations</li><li>Intimate celebrations at The Brighton House</li><li>Vow renewals, commitment ceremonies and blessings</li></ul><div className={styles.actions}><a className={styles.primary} href={weddingEmail}>Ask about your date</a><a className={styles.textLink} href="/interfaith-ceremonies">Ceremony details</a></div><p className={styles.note}>Wedding enquiries for February 2027 onward are welcome. Legal marriage bookings remain subject to Jess’s PEI appointment approval; venue arrangements and capacity are confirmed individually.</p></div>
      </section>
      <section id="readings" className={`${styles.split} ${styles.readingSection}`} aria-labelledby="readings-title">
        <div className={styles.serviceCopy}><span id="private-sessions" /><p className={styles.eyebrow}>PSYCHIC READINGS · THE HIGH PRIESTjESS</p><h2 id="readings-title">What’s calling<br />for <span>clarity?</span></h2><p>Relationships. A new chapter. The question you keep coming back to. Bring what’s on your mind for a private intuitive conversation with Jess.</p><p>Come curious, with room for your own perspective and choices.</p><div className={styles.price}><strong>CA$111</strong><span>45 minutes · Private Zoom · Worldwide</span></div><div className={styles.actions}><a className={styles.primary} href={bookingUrl} target="_blank" rel="noopener noreferrer">Choose a time & book</a><a className={styles.textLink} href="/private-readings">Meet your intuitive</a></div><p className={styles.note}>Choose your date and time, then review payment details on Calendly. Prefer to meet in Charlottetown? <a href="mailto:jessgoodvibesonly@gmail.com?subject=In-person%20psychic%20reading">Ask about an in-person reading.</a></p><p className={styles.note}>Creative exchanges are welcome. If cost is a barrier, <a href="https://earth-school-the-multiverse.vercel.app/reading-exchange/">talk to Jess about a reading exchange</a>.</p></div>
        <div className={styles.quotePanel}><img src="/peace-iridescent.svg" width="90" height="90" alt="" /><blockquote>“What if one conversation could change the way you see everything?”</blockquote><p>Jess ☮️</p><a className={styles.textLink} href={bookingUrl} target="_blank" rel="noopener noreferrer">Book your private reading</a></div>
      </section>
      <section id="homestead" className={styles.homestead} aria-labelledby="homestead-title"><div><p className={styles.eyebrow}>ISLAND ROOTS HOMESTEAD · CHARLOTTETOWN</p><h2 id="homestead-title">Make space for<br /><span>something meaningful.</span></h2></div><div><p>Island Roots brings my love of connection, creativity and spiritual exploration into real life. The Brighton House is the setting I’m preparing for intimate ceremonies in Charlottetown.</p><p>Interested in a personal experience, meditation, a workshop or a small gathering? Tell me what you’re imagining. We’ll discuss what’s possible, availability and a personal quote before anything is booked.</p><div className={styles.actions}><a className={styles.primary} href="#enquire">Plan something with Jess</a><a className={styles.textLink} href="/interfaith-ceremonies">The Brighton House ceremonies</a></div><p className={styles.note}>Visits and experiences are by arrangement. Enquiries do not reserve a date.</p></div></section>
      <section id="enquire" className={styles.contact} aria-labelledby="enquire-title"><div><p className={styles.eyebrow}>LET’S START WITH A CONVERSATION</p><h2 id="enquire-title">Tell me what<br />you have in mind.</h2><p>A date you’re dreaming of? An idea for Island Roots? A question before you book? I’d love to hear it.</p><a className={styles.email} href="mailto:jessgoodvibesonly@gmail.com">jessgoodvibesonly@gmail.com</a><p className={styles.note}>Ready for a psychic reading?<br /><a href={bookingUrl} target="_blank" rel="noopener noreferrer">Choose your appointment time.</a></p></div><EnquiryComposer /></section>
      <section id="credentials" className={styles.about}><p className={styles.eyebrow}>THE HUMAN BEHIND IT ALL</p><h2>Intuitive. Artist. Minister.<br /><span>Always Jess.</span></h2><p>I’m an ordained interfaith minister, published author and educator based in Charlottetown. My work brings together spiritual exploration, creativity and human connection—whether we’re talking about your next chapter or celebrating one.</p><a className={styles.textLink} href="/my-story">Read my story</a></section>
      <section id="earth-school" className={styles.creative}><p className={styles.eyebrow}>MORE FROM MY WORLD</p><h2>Curiosity doesn’t stop here.</h2><div><a href="https://play.fn.gg/island/8960-2447-3532?pl=cr00001">Play EARTH SCHOOL in Fortnite</a><a href="https://earth-school-the-multiverse.vercel.app/">Explore the Multiverse</a><a id="art" href="/art">My original art</a><a id="talks" href="/bringing-the-light-to-ai">Learn AI with Jess</a><a href="/inner-circle">The Inner Circle</a></div></section>
    </main>
    <footer className={styles.footer}><a className={styles.brand} href="/">Jess Good Vibes Only ☮️</a><p>Charlottetown, Prince Edward Island · Online worldwide</p><div><a href="https://www.instagram.com/jessgoodvibesonly/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.linkedin.com/in/jessica-simmonds-aspire4/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="mailto:jessgoodvibesonly@gmail.com">Email Jess</a></div></footer>
  </div>;
}
