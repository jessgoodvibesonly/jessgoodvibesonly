import Link from "next/link";
import WeddingEnquiry from "../components/WeddingEnquiry";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interfaith Ceremonies & Weddings | Rev. Dr. Jess Simmonds",
  description: "Meet Rev. Dr. Jess Simmonds and explore personalized interfaith ceremonies, intimate weddings and meaningful life celebrations in Prince Edward Island. 2027 wedding inquiries welcome.",
};

const packages = [
 { name: "The Eternal Love Ceremony", price: "$555 CAD", description: "A beautifully personal ceremony at my Charlottetown venue, The Brighton House, for the couple and two adult witnesses — four attendees total.", note: "Includes a conversation about your wishes, personalized ceremony wording and vows, and a 20–30-minute ceremony." },
 { name: "The Sacred Union Experience", price: "$1,111 CAD", description: "An intimate homestead wedding for up to 20 attendees total, including the couple and two required adult witnesses, subject to confirmation of the space for your gathering.", note: "Includes a pre-wedding consultation, fully customized interfaith or nonreligious ceremony, optional symbolic ritual, approximately 45-minute ceremony, and up to 90 minutes of access to the designated ceremony space." },
];

function inquire(subject: string) {
 return "mailto:jessgoodvibesonly@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent("Hi Jess,\n\n"+subject+"\n\nMy preferred dates:\nWhat I have in mind:\n\nThank you!");
}

export default function InterfaithPage() {
 return <main className="ceremony-page">
   <header className="ceremony-nav"><Link className="ceremony-mark" href="/"><img src="/peace-iridescent.svg" alt="" width="34" height="34"/><strong>Jess Good Vibes Only</strong></Link><nav><Link href="/">Home</Link><a href="#about">Meet Jess</a><a href="#offerings">Ceremonies</a><a href="#venue">Venue</a><a href="#collaborators">Local guide</a><a href="#faq">FAQ</a><a href="#inquire">Inquire</a></nav></header>
   <section className="ceremony-hero">
     <p className="ceremony-kicker">INTERFAITH • SPIRITUAL • INCLUSIVE</p>
     <h1>Island Roots Homestead<br/><span>Weddings &amp; ceremonies</span></h1>
     <p className="ceremony-lede">Plan an intimate Charlottetown ceremony with Rev. Dr. Jess at The Brighton House. Bring your story, your questions and the traditions you want to keep.</p>
     <p className="ceremony-status">February 2027 onward • Symbolic ceremonies and vow renewals • Legal weddings subject to confirmation of authorization</p>
     <a className="ceremony-button" href={inquire("Complimentary 15-minute wedding consultation")}>Request a free 15-minute consultation ↗</a> <a className="ceremony-button" href={inquire("Request a complimentary Brighton House virtual tour")}>Request a virtual tour ↗</a>
   </section>
   <section className="ceremony-about" id="about"><div><p className="ceremony-kicker">MEET YOUR CELEBRANT</p><h2>Rev. Dr. Jess Simmonds</h2><p>Ordained interfaith minister, spiritual guide, educator, author and creator of EARTH SCHOOL, based in Charlottetown, Prince Edward Island. Jess has previously officiated a wedding.</p><p>With more than 25 years of experience teaching, creating and connecting with people, Jess brings warmth, creativity, presence and an open heart to life&apos;s meaningful moments. Her background includes metaphysics, spiritual counselling, clinical hypnotherapy, meditation and holistic wellness.</p><p>Every love story is different. Ceremonies can be spiritual, secular, interfaith, traditional, imaginative or beautifully simple—always shaped around the people involved.</p></div><aside><span>☮</span><p>Love, light &amp; levity.</p><small>CHERISH THE MOMENT. CELEBRATE YOUR WAY.</small></aside></section>
   <section id="offerings" className="ceremony-offerings"><p className="ceremony-kicker">FEBRUARY 2027 ONWARD • WITH LOVE, LIGHT &amp; LEVITY</p><h2>Make it yours.</h2><p>Two thoughtfully designed wedding experiences at my Charlottetown venue, The Brighton House. Photography, flowers, décor and refreshments are arranged separately by the couple. Ask about your preferred date now. Legal wedding bookings will be confirmed once Jess has active PEI marriage authorization.</p><div className="ceremony-cards">{packages.map(p=><article key={p.name}><h3>{p.name}</h3><strong>{p.price}</strong><p>{p.description}</p><small>{p.note}</small><a href={inquire("February 2027 wedding ceremony inquiry — "+p.name)}>Enquire about this package ↗</a></article>)}</div></section>
   <section className="ceremony-gathering"><div><p className="ceremony-kicker">SMALL GATHERINGS • CHARLOTTETOWN</p><h2>A little magic, close to home.</h2><p>Dreaming of a cozy, meaningful winter wedding? Both wedding experiences are planned for my Charlottetown venue, The Brighton House, near Victoria Park for beautiful outdoor photographs. You'll arrange your own photography and any extras, keeping your ceremony simple and personal.</p><p>The larger experience is designed for a maximum of 20 people total, including the couple and witnesses. The ceremony space is on one level. Wheelchair ramp access can be arranged in advance. Please share accessibility needs and your guest count so we can confirm the arrangements.</p></div><div><p className="ceremony-kicker">OTHER MILESTONES</p><h2>Beyond weddings.</h2><p>Interested in a vow renewal, commitment celebration, blessing, memorial, life transition ritual or a personally meaningful ceremony? Reach out to discuss what you envision. Non-legal ceremonial services can be explored separately from marriage solemnization.</p></div></section>
   <section className="ceremony-venue" id="venue"><p className="ceremony-kicker">THE BRIGHTON HOUSE</p><h2>Come on in.</h2><p>Real photographs of the home at Island Roots Homestead. These show the space as it is, not a staged wedding setup.</p><div className="ceremony-venue-grid"><figure><img src="/brighton-house/dining-room.jpg" alt="The Brighton House dining room with its long dining table" width="4032" height="2268" loading="lazy" decoding="async"/><figcaption>Dining room · actual Brighton House photograph</figcaption></figure><figure><img src="/brighton-house/kitchen.jpg" alt="The Brighton House kitchen and colourful original art" width="4032" height="2268" loading="lazy" decoding="async"/><figcaption>Kitchen · actual Brighton House photograph</figcaption></figure></div></section>
   <section id="collaborators" className="ceremony-offerings ceremony-faq">
     <p className="ceremony-kicker">ISLAND ROOTS HOMESTEAD · WITH LOVE, LIGHT &amp; LEVITY</p>
     <h2>Local wedding collaborators</h2>
     <p>Planning a celebration on PEI? Contact each business directly for dates, pricing and reservations. These services are separate from your ceremony package.</p>
     <div className="ceremony-faq-list">
       <article><h3>Kaur’s Boutique · Stratford</h3><p>Fittings and alterations for wedding gowns and South Asian wedding attire, including pieces purchased elsewhere. Contact the boutique early to arrange a fitting.</p><a href="https://kaursboutique.ca/">Visit Kaur’s Boutique ↗</a></article>
       <article><h3>Merchantman · Charlottetown</h3><p>Gather for a private dinner in the Anchor Room after your ceremony. Ask about the three-course dinner or the standard menu.</p><a href="https://merchantman.ca/private-dining/">Explore private dining ↗</a></article>
       <article><h3>Down by the Bridge · Grand Tracadie</h3><p>For a larger celebration, ask about The Hall and the Event Centre. The venue can accommodate seated dinners for up to about 150 guests.</p><a href="https://downbythebridge.ca/contact/">Contact Down by the Bridge ↗</a></article>
     </div>
   </section>
   <section id="faq" className="ceremony-offerings ceremony-faq">
     <p className="ceremony-kicker">THE BRIGHTON HOUSE · WITH LOVE, LIGHT &amp; LEVITY</p>
     <h2>Frequently asked questions</h2>
     <div className="ceremony-faq-list">
       <article><h3>What kinds of ceremonies do you offer?</h3><p>I offer intimate symbolic weddings, elopement celebrations and vow renewals at The Brighton House in Charlottetown. We will shape your ceremony together around your words, people and traditions. All couples, all faiths and people with no religious affiliation are welcome.</p></article>
       <article><h3>Can we write our own vows?</h3><p>Absolutely! Bring your own vows, ask me for prompts or let us create something together. Include meaningful readings, music, cultural traditions or spiritual rituals, or keep it beautifully simple and secular.</p></article>
       <article><h3>Can you legally marry us?</h3><p>I am an ordained interfaith minister and have previously officiated a wedding. I welcome enquiries for February 2027 onward. Legal marriage bookings are subject to confirmation of my active PEI marriage authorization. Symbolic ceremonies and vow renewals are available independently. Couples planning a legal marriage will also need a valid PEI marriage licence and two adult witnesses. <a href="https://www.princeedwardisland.ca/en/information/justice-and-public-safety/getting-a-marriage-license-in-pei">PEI marriage licence information</a>.</p></article>
       <article><h3>Where will our ceremony take place?</h3><p>The Brighton House, home of Island Roots Homestead, is a private home in Charlottetown near Victoria Park. A complimentary virtual tour is available by arrangement.</p></article>
       <article><h3>How many guests can we invite?</h3><p>Eternal Love is for the couple and two adult witnesses (four attendees total). Sacred Union accommodates up to 20 attendees total, including the couple and witnesses, subject to confirmation of your gathering arrangements.</p></article>
       <article><h3>Is the venue wheelchair accessible?</h3><p>The ceremony space is on one level, and wheelchair ramp access can be arranged in advance. Share your accessibility needs with me so we can plan your visit together.</p></article>
       <article><h3>How much does a ceremony cost?</h3><p>Eternal Love is $555 CAD and Sacred Union is $1,111 CAD. <a href="#offerings">See both packages and their inclusions</a>. Photography, flowers, décor and refreshments are arranged separately.</p></article>
       <article><h3>Can you help us find local wedding vendors?</h3><p>We can discuss local Island businesses and creative professionals to help you personalize your celebration as part of your planning conversation.</p></article>
       <article><h3>How do we get started?</h3><p>Enquiries are welcome for February 2027 onward. Request a complimentary 15-minute consultation or virtual tour and tell me your preferred date, package, guest count and accessibility needs. <a href="#inquire">Send your enquiry</a>.</p></article>
     </div>
   </section>
   <section className="ceremony-offerings"><p className="ceremony-kicker">SPIRITUAL COUNSELLING</p><h2>A conversation with your interfaith minister.</h2><p>Bring a question about faith, a change in your family or a tradition you want to honour together. People of every faith and those with no religious affiliation are welcome.</p><p>45-minute private spiritual counselling session · CA$75. Meet online or request an in-person visit in Charlottetown.</p><a className="ceremony-button" href={inquire("Request a spiritual counselling appointment")}>Ask about spiritual counselling ↗</a></section>
   <section className="ceremony-cta" id="inquire"><p className="ceremony-kicker">LET'S DREAM IT UP</p><h2>Your moment deserves to feel like you.</h2><p>Share your ideal date, preferred package, total attendees, accessibility needs and the kind of experience you have in mind. I&apos;d love to hear your story!</p><WeddingEnquiry /><a className="ceremony-button" href={inquire("February 2027 ceremony inquiry — Rev. Dr. Jess Simmonds")}>Enquire with Jess ↗</a><p className="ceremony-legal">Symbolic ceremonies and vow renewals can be arranged independently. Legal marriage bookings will be confirmed once Jess has active PEI marriage authorization.</p></section>
   <footer className="ceremony-footer"><Link href="/">← Back to Jess Good Vibes Only</Link><span>The Brighton House · Island Roots Homestead • Charlottetown, PEI • love, light &amp; levity ☮</span></footer>
 </main>;
}
