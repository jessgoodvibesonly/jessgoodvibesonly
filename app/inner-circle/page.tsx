import { benefits, price, checkout, signup } from "./offer";
import Link from "next/link";

export const metadata = {
  title: "The Inner Circle | EARTH SCHOOL",
  description: `The Inner Circle with Rev. Dr. Jess Simmonds · ${price}. ${benefits}`,
};

const highlights = [
  ["MONTHLY GROUP GATHERING", "Join Jess and the group live once a month to reflect on what’s happening in your life."],
  ["WEEKLY VOICE TRANSMISSIONS", "Each week, listen to a voice transmission from Jess in your own time."],
];

export default function InnerCircle() {
  return <main style={{minHeight:"100vh",background:"radial-gradient(circle at 80% 0%, #49315c 0, transparent 35%), radial-gradient(circle at 10% 30%, #233f48 0, transparent 35%), #11121b",color:"#f6ebdd",fontFamily:"Georgia, serif",padding:"24px 20px 90px"}}>
    <div style={{maxWidth:940,margin:"0 auto"}}>
      <nav aria-label="Explore Jess’s work" style={{padding:"18px 0 28px",display:"flex",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}>
        <Link href="/" style={{color:"#e8cd9c",textDecoration:"none",letterSpacing:2,fontFamily:"sans-serif",fontSize:13}}>← JESS GOOD VIBES ONLY</Link>
        <span style={{color:"#e8cd9c",letterSpacing:2,fontFamily:"sans-serif",fontSize:12}}>EARTH SCHOOL · A TEMPORARY HUMAN EXPERIENCE</span>
      </nav>
      <nav aria-label="Explore the EARTH SCHOOL Multiverse" style={{display:"flex",gap:"14px 22px",flexWrap:"wrap",marginBottom:35,fontFamily:"sans-serif",fontSize:16}}>
        <a href="https://earth-school-the-multiverse.vercel.app/" style={{color:"#e8cd9c"}}>The Multiverse</a>
        <a href="https://earth-school-neo-nova.jessgoodvibesonly.chatgpt.site" style={{color:"#e8cd9c"}}>NEO&amp;NOVA <small>ai</small></a>
        <Link href="/bringing-the-light-to-ai" style={{color:"#e8cd9c"}}>Bringing the Light to AI</Link>
        <a href="https://earthschoolmagicshop.vercel.app/" style={{color:"#e8cd9c"}}>The Magic Shop</a>
      </nav>
      <section style={{textAlign:"center",padding:"20px 0 45px"}}>
        <p style={{letterSpacing:5,color:"#ddba89",fontSize:13,fontFamily:"sans-serif"}}>MONTHLY GROUP MEMBERSHIP</p>
        <h1 style={{fontSize:"clamp(3.1rem,9vw,6.3rem)",lineHeight:1.08,margin:"18px 0",fontWeight:400}}>THE INNER CIRCLE</h1>
        <p style={{fontStyle:"italic",fontSize:"clamp(1.2rem,3vw,1.65rem)",color:"#e9d1de"}}>The art of remembering who you are.</p>
        <p style={{maxWidth:690,margin:"28px auto",lineHeight:1.85,fontSize:18}}>Join Rev. Dr. Jess Simmonds and the Inner Circle for a moment to pause, listen and reflect.</p>
        <div style={{border:"1px solid #be9876",borderRadius:20,background:"#ffffff0b",maxWidth:445,margin:"35px auto 0",padding:"30px 25px"}}>
          <p style={{fontFamily:"sans-serif",fontSize:12,letterSpacing:3,color:"#e8cd9c"}}>THE INNER CIRCLE · MONTHLY MEMBERSHIP</p>
          <div style={{fontSize:34,margin:"12px 0"}}>{price}</div>
          <p style={{fontFamily:"sans-serif",fontSize:17,lineHeight:1.6}}>{benefits}</p>
          <p style={{fontSize:14,lineHeight:1.7,opacity:.85,marginTop:18}}>Review your monthly subscription in Stripe before you join.</p>
          <a href={checkout} aria-label={signup + ". " + benefits + " Opens Stripe in a new tab."} target="_blank" rel="noopener noreferrer" style={{display:"inline-block",background:"#e9c28e",color:"#1b1720",padding:"14px 22px",borderRadius:40,textDecoration:"none",fontFamily:"sans-serif",fontWeight:700,marginTop:10}}>{signup}</a>
          <p style={{fontSize:16,marginTop:24}}><Link href="/inner-circle/members" style={{color:"#e8cd9c"}}>Member sign-in and renewal settings</Link></p>
        </div>
      </section>
      <section style={{margin:"45px 0 55px"}}>
        <h2 style={{textAlign:"center",fontSize:"clamp(2rem,5vw,3rem)",fontWeight:400}}>Inside the Circle</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(245px,1fr))",gap:18,marginTop:30}}>
          {highlights.map(([heading,copy])=><article key={heading} style={{padding:26,borderRadius:18,background:"#ffffff0b",border:"1px solid #ffffff25"}}>
            <h3 style={{fontFamily:"sans-serif",fontSize:13,letterSpacing:2,color:"#e8cd9c"}}>{heading}</h3>
            <p style={{lineHeight:1.75,fontSize:16}}>{copy}</p>
          </article>)}
        </div>
      </section>
      <section style={{maxWidth:700,margin:"0 auto",textAlign:"center",borderTop:"1px solid #ffffff35",paddingTop:45}}>
        <h2 style={{fontSize:"clamp(1.7rem,4vw,2.6rem)",fontWeight:400}}>Understand the pattern.<br/>Question the story.<br/>Choose the loving action.</h2>
        <p style={{lineHeight:1.8,marginTop:24}}>All levels of awareness welcome. The 45-minute intuitive reading is a separate booking. No particular spiritual belief is required.</p>
        <p style={{fontSize:13,opacity:.72,lineHeight:1.6,marginTop:26}}>EARTH SCHOOL is an independent teaching experience inspired by multiple traditions and is not affiliated with or endorsed by the publishers of A Course in Miracles. Review the subscription price, payment frequency and terms in Stripe before completing checkout.</p>
        <Link href="/" style={{color:"#e8cd9c",display:"inline-block",marginTop:26}}>← Return to the website</Link>
      </section>
    </div>
  </main>;
}
