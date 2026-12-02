def page(theme):
    green = theme == "green"
    c1, c2, bg, card = ("#2F6B3F", "#E8F3EA", "#F7FBF7", "#FFFFFF") if green else ("#B4532A", "#FBEDE3", "#FFF9F4", "#FFFFFF")
    contact = """
  <section class="contact"><h2>Visit or order ahead</h2>
   <div class="cgrid"><div><b>Address</b><p>Avenue du Commerce 12, Gombe, Kinshasa</p></div>
   <div><b>Hours</b><p>Mon–Sat 6:30–19:00 · Sun 7:00–13:00</p></div>
   <div><b>Phone</b><p>+243 000 000 000</p></div></div>
   <form><input placeholder="Your name"><input placeholder="Phone or email"><textarea placeholder="Your order or question"></textarea><button type="button">Send message</button></form>
  </section>""" if green else ""
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><title>Maison Pain</title><style>
*{{box-sizing:border-box;margin:0;padding:0}} body{{font-family:Georgia,'Times New Roman',serif;background:{bg};color:#2B2118}}
nav{{display:flex;justify-content:space-between;align-items:center;padding:22px 56px;background:{card};border-bottom:1px solid #0001}}
nav b{{font-size:26px;color:{c1};letter-spacing:1px}} nav span{{font-family:Arial,sans-serif;font-size:15px;margin-left:26px;color:#5a4a3a}}
.hero{{display:grid;grid-template-columns:1.1fr 1fr;gap:40px;align-items:center;padding:64px 56px;background:linear-gradient(120deg,{c2},{bg})}}
.hero h1{{font-size:56px;line-height:1.05;color:#2B2118}} .hero p{{font-family:Arial,sans-serif;font-size:19px;color:#5a4a3a;margin:18px 0 28px;line-height:1.5}}
.btn{{display:inline-block;background:{c1};color:#fff;font-family:Arial,sans-serif;font-weight:700;padding:15px 28px;border-radius:30px;margin-right:12px}}
.btn.o{{background:transparent;color:{c1};border:2px solid {c1}}}
.art{{height:340px;border-radius:24px;background:radial-gradient(circle at 30% 35%,#E9B872 0 70px,transparent 71px),radial-gradient(circle at 62% 58%,#D49A55 0 95px,transparent 96px),radial-gradient(circle at 40% 72%,#F1CC8F 0 55px,transparent 56px),{c1}22;box-shadow:0 20px 50px #0002}}
.menu{{padding:56px}} .menu h2,.contact h2{{font-size:36px;margin-bottom:24px}}
.grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}}
.it{{background:{card};border-radius:18px;padding:20px;box-shadow:0 6px 20px #0001}} .ph{{height:120px;border-radius:12px;background:linear-gradient(135deg,#F1CC8F,#D49A55);margin-bottom:14px}}
.it b{{font-size:19px}} .it p{{font-family:Arial,sans-serif;color:#7a6a5a;font-size:14px;margin:6px 0 10px}} .it i{{font-style:normal;font-family:Arial,sans-serif;font-weight:700;color:{c1}}}
.pre{{margin:0 56px 56px;padding:34px 40px;border-radius:22px;background:{c1};color:#fff;display:flex;justify-content:space-between;align-items:center}}
.pre h3{{font-size:30px}} .pre p{{font-family:Arial,sans-serif;opacity:.85;margin-top:6px}} .pre .btn{{background:#fff;color:{c1}}}
.contact{{padding:10px 56px 56px}} .cgrid{{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-bottom:22px;font-family:Arial,sans-serif}}
.cgrid div{{background:{card};padding:18px;border-radius:14px}} .cgrid p{{color:#6a5a4a;margin-top:6px}}
form{{display:grid;grid-template-columns:1fr 1fr;gap:14px}} input,textarea{{font:16px Arial;padding:14px;border-radius:10px;border:1px solid #0002;background:#fff}}
textarea{{grid-column:1/3;height:90px}} form button{{grid-column:1/3;justify-self:start;background:{c1};color:#fff;border:0;padding:14px 26px;border-radius:30px;font:700 16px Arial}}
footer{{padding:26px 56px;font-family:Arial,sans-serif;font-size:14px;color:#7a6a5a;border-top:1px solid #0001}}
</style></head><body>
<nav><b>MAISON PAIN</b><div><span>Menu</span><span>Pre-order</span><span>About</span><span>{"Contact" if green else "Visit"}</span></div></nav>
<section class="hero"><div><h1>Fresh bread,<br>baked every morning in Kinshasa.</h1><p>Croissants, baguettes and celebration cakes, made by hand with local ingredients. Order before 8 pm, pick up warm tomorrow.</p><a class="btn">Pre-order now</a><a class="btn o">See the menu</a></div><div class="art"></div></section>
<section class="menu"><h2>Today's menu</h2><div class="grid">
<div class="it"><div class="ph"></div><b>Butter croissant</b><p>Flaky, golden, 24h dough</p><i>2,500 FC</i></div>
<div class="it"><div class="ph"></div><b>Country baguette</b><p>Crisp crust, soft crumb</p><i>1,800 FC</i></div>
<div class="it"><div class="ph"></div><b>Mango tart</b><p>Seasonal fruit, vanilla cream</p><i>6,000 FC</i></div>
<div class="it"><div class="ph"></div><b>Celebration cake</b><p>Made to order, 2 days ahead</p><i>from 45,000 FC</i></div>
</div></section>
<section class="pre"><div><h3>Pre-order online, skip the line</h3><p>Choose your items, pick a time, pay on pickup.</p></div><a class="btn">Start my order</a></section>
{contact}
<footer>Maison Pain · Concept prototype</footer></body></html>"""
open("proto_v1.html","w").write(page("warm")); open("proto_v2.html","w").write(page("green"))
