import Link from "next/link";
import WeddingEnquiry from "../components/WeddingEnquiry";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interfaith Ceremonies & Weddings | Rev. Dr. Jess Simmonds",
  description: "Meet Rev. Dr. Jess Simmonds and explore personalized interfaith ceremonies, intimate weddings and meaningful life celebrations in Prince Edward Island. 2027 wedding inquiries welcome.",
};

const packages = [
 { name: "The Eternal Love Ceremony", description: "A beautifully personal ceremony at my Charlottetown venue, The Brighton House for the couple and two adult witnesses — four attendees total.", note: "Includes a conversation about your wishes, personalized ceremony wording and vows, and a 20–30-minute ceremony." },
 { name: "The Sacred Union Experience", description: "An intimate homestead wedding for up to 20 attendees total, including the couple and two required adult witnesses, subject to confirmed venue capacity.", note: "Includes a pre-wedding consultation, fully customized interfaith or nonreligious ceremony, optional symbolic ritual, approximately 45-minute ceremony, and up to 90 minutes of access to the designated ceremony space." },
];

function inquire(subject: string) {
 return "mailto:jessgoodvibesonly@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent("Hi Jess,\n\n"+subject+"\n\nMy preferred dates:\nWhat I have in mind:\n\nThank you!");
}

export default function InterfaithPage() {
 return <main className="ceremony-page">
   <header className="ceremony-nav"><Link className="ceremony-mark" href="/"><img src="/peace-iridescent.svg" alt="" width="34" height="34"/><strong>Jess Good Vibes Only</strong></Link><nav><Link href="/">Home</Link><a href="#about">Meet Jess</a><a href="#offerings">Ceremonies</a><a href="#inquire">Inquire</a></nav></header>
   <section className="ceremony-hero">
     <p className="ceremony-kicker">INTERFAITH • SPIRITUAL • INCLUSIVE</p>
     <h1>Island Roots Homestead<br/><span>Weddings &amp; ceremonies</span></h1>
     <p className="ceremony-lede">Plan an intimate Charlottetown ceremony with Rev. Dr. Jess at The Brighton House. Bring your story, your questions and the traditions you want to keep.</p>
     <p className="ceremony-status">February 2027 wedding inquiries welcome • Marriage Commissioner application opens January 2027 • Dates subject to appointment approval</p>
     <a className="ceremony-button" href="https://calendly.com/aspiritualwarriorspath/free-30-minute-1-1-with-rev-dr-jess">Book a free 30-minute call ↗</a> <a className="ceremony-button" href={inquire("Request a free Island Roots Homestead visit")}>Enquire about Island Roots ↗</a>
   </section>
   <section className="ceremony-about" id="about"><div><p className="ceremony-kicker">MEET YOUR CELEBRANT</p><h2>Rev. Dr. Jess Simmonds</h2><p>Interfaith minister, spiritual guide, educator, author and creator of EARTH SCHOOL, based in Charlottetown, Prince Edward Island.</p><p>With more than 25 years of experience teaching, creating and connecting with people, Jess brings warmth, creativity, presence and an open heart to life&apos;s meaningful moments. Her background includes metaphysics, spiritual counselling, clinical hypnotherapy, meditation and holistic wellness.</p><p>Every love story is different. Ceremonies can be spiritual, secular, interfaith, traditional, imaginative or beautifully simple—always shaped around the people involved.</p></div><aside><span>☮</span><p>Love, light &amp; levity.</p><small>CHERISH THE MOMENT. CELEBRATE YOUR WAY.</small></aside></section>
   <section id="offerings" className="ceremony-offerings"><p className="ceremony-kicker">FEBRUARY 2027 ONWARD • PROPOSED CEREMONY EXPERIENCES</p><h2>Make it yours.</h2><p>Two thoughtfully designed wedding experiences at my Charlottetown venue, The Brighton House. Photography, flowers, décor and refreshments are arranged separately by the couple. Ask about your preferred date now. Jess confirms legal wedding bookings once her PEI appointment is in place.</p><div className="ceremony-cards">{packages.map(p=><article key={p.name}><h3>{p.name}</h3><p>{p.description}</p><small>{p.note}</small><a href={inquire("February 2027 wedding ceremony inquiry — "+p.name)}>Request a quote ↗</a></article>)}</div></section>
   <section className="ceremony-gathering"><div><p className="ceremony-kicker">SMALL GATHERINGS • CHARLOTTETOWN</p><h2>A little magic, close to home.</h2><p>Dreaming of a cozy, meaningful winter wedding? Both wedding experiences are planned for my Charlottetown venue, The Brighton House, near Victoria Park for beautiful outdoor photographs. You'll arrange your own photography and any extras, keeping your ceremony simple and personal.</p><p>The larger experience is designed for a maximum of 20 people total, including the couple and witnesses. This is a proposed limit, subject to confirmation of the home's safe permitted capacity, insurance and any applicable venue requirements.</p></div><div><p className="ceremony-kicker">OTHER MILESTONES</p><h2>Beyond weddings.</h2><p>Interested in a vow renewal, commitment celebration, blessing, memorial, life transition ritual or a personally meaningful ceremony? Reach out to discuss what you envision. Non-legal ceremonial services can be explored separately from marriage solemnization.</p></div></section>
   <section className="ceremony-offerings"><p className="ceremony-kicker">SPIRITUAL COUNSELLING</p><h2>A conversation with your interfaith minister.</h2><p>Bring a question about faith, a change in your family or a tradition you want to honour together. People of every faith and those with no religious affiliation are welcome.</p><p>45-minute private spiritual counselling session · CA$75. Meet online or request an in-person visit in Charlottetown.</p><a className="ceremony-button" href={inquire("Request a spiritual counselling appointment")}>Ask about spiritual counselling ↗</a></section>
   <section className="ceremony-cta" id="inquire"><p className="ceremony-kicker">LET'S DREAM IT UP</p><h2>Your moment deserves to feel like you.</h2><p>Share your ideal date, number of guests and the kind of experience you have in mind. I&apos;d love to hear your story!</p><WeddingEnquiry /><a className="ceremony-button" href={inquire("February 2027 ceremony inquiry — Rev. Dr. Jess Simmonds")}>Enquire with Jess ↗</a><p className="ceremony-legal">PEI Marriage Commissioner applications reopen in January 2027. Legal marriage ceremonies cannot be confirmed or conducted in that capacity unless and until the required appointment/licence is granted. Request a quote for your preferred date and guest count.</p></section>
   <footer className="ceremony-footer"><Link href="/">← Back to Jess Good Vibes Only</Link><span>The Brighton House · Island Roots Homestead • Charlottetown, PEI • love, light &amp; levity ☮</span></footer>
 </main>;
}
