import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Archive,
  ArrowRight,
  Bell,
  Hash,
  Link2,
  MessageSquare,
  Mic,
  Paperclip,
  Phone,
  Pin,
  Radio,
  Search,
  Settings,
  ShieldCheck,
  Smile,
  Star,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import Logo from "@/components/common/logo";
import AmbientBackground from "@/components/common/ambient-background";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store";
import { cn } from "@/lib/utils";

const NAV = [
  { id: "what", label: "What it is" },
  { id: "features", label: "Features" },
  { id: "how", label: "How it works" },
  { id: "guide", label: "How to use" },
  { id: "deep", label: "Deep dive" },
  { id: "journey", label: "Example" },
  { id: "faq", label: "FAQ" },
];

const FEATURES = [
  {
    icon: MessageSquare,
    name: "Direct messages",
    why: "Private 1:1 threads",
    text: "Search a person, open a DM, and keep a running conversation. The sidebar lists people you already talk to so you can jump back in.",
  },
  {
    icon: Hash,
    name: "Channels",
    why: "Groups in one place",
    text: "Create a named channel, add members, or join with an invite code. Admins can manage members, mute, ban, and review activity.",
  },
  {
    icon: Phone,
    name: "Voice & video calls",
    why: "Talk without leaving chat",
    text: "From a DM header, start a voice or video call. Incoming calls appear as an overlay so you can accept or decline without leaving the thread.",
  },
  {
    icon: Radio,
    name: "Live presence",
    why: "Know who is around",
    text: "Green dots show who is online. Headers show typing, recording, last seen, and online/offline so you know when to send or wait.",
  },
  {
    icon: UserPlus,
    name: "Friends",
    why: "Find people you know",
    text: "The Friends panel handles requests, suggestions, accept/reject, and blocking. It is how you grow the people you can message.",
  },
  {
    icon: Mic,
    name: "Voice notes & files",
    why: "More than text",
    text: "Attach files (images preview in-thread), or hold the mic to record a voice note. Recipients play audio inline.",
  },
  {
    icon: Smile,
    name: "Message tools",
    why: "Keep threads tidy",
    text: "Reply, react, edit, delete (for you or everyone), pin, star, report, and search inside a conversation. Receipts show delivered and read.",
  },
  {
    icon: Settings,
    name: "Profile & settings",
    why: "You control the room",
    text: "Set name, photo, username, bio, and status. Settings covers language (English, Hindi, Marathi), privacy, notification types, and password.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Create an account",
    body: "On Sign in, switch to Sign up with email and password. If you already have an account, log in. Forgot password sends a reset from the same screen.",
  },
  {
    n: "02",
    title: "Set up your profile",
    body: "TalkOrbit asks for first and last name before chat. Add a photo, username, bio, status, and an accent color so others recognize you in lists.",
  },
  {
    n: "03",
    title: "Open the chat workspace",
    body: "The left sidebar holds Direct Messages and Channels. Search filters those lists. The main pane stays empty until you pick a conversation.",
  },
  {
    n: "04",
    title: "Start or join a thread",
    body: "Use + next to Direct Messages to search people. Use + next to Channels to create a group, or the link icon to join with an invite code.",
  },
  {
    n: "05",
    title: "Talk in real time",
    body: "Type in the composer, attach a file, record a voice note, or call from the header. Messages, typing, and presence update live over the connection.",
  },
];

const GUIDE = [
  {
    title: "Sign up or sign in",
    expect: "You land on Profile if this is a new account, or Chat if your profile is already set.",
    detail:
      "Open TalkOrbit and use Login or Sign up. Email and password are required. After a successful login, an incomplete profile is redirected to /profile automatically.",
  },
  {
    title: "Finish your profile first",
    expect: "Save & continue opens the chat workspace.",
    detail:
      "Enter first and last name (required). Optionally add username, bio, status message, avatar, and accent color. You cannot stay in chat until this is done.",
  },
  {
    title: "Find the sidebar",
    expect: "On phones, the list fills the screen until you open a chat; then a back control returns you to the list.",
    detail:
      "Logo, notifications bell, Friends, and Settings sit at the top. Search conversations filters DMs and channels. Your name and logout live at the bottom.",
  },
  {
    title: "Start a DM",
    expect: "A thread opens with that person. If you already had history, it loads with older messages as you scroll up.",
    detail:
      "Tap the + beside Direct Messages, search by name, and select a result. Their online state appears on the avatar and in the header.",
  },
  {
    title: "Create or join a channel",
    expect: "The channel appears under Channels and opens in the main pane.",
    detail:
      "Create Channel asks for a name and members. Join with invite uses a code from a channel admin (Manage in the channel header).",
  },
  {
    title: "Send a message",
    expect: "Your bubble appears on the right in coral. Incoming messages sit on the left. Receipts update as they are delivered and read.",
    detail:
      "Type in the bar and press Enter or Send. Paperclip attaches a file. Empty composer shows a mic for a voice note. Smile opens emoji.",
  },
  {
    title: "Use the conversation header",
    expect: "Calls, search, and extras stay attached to the current thread.",
    detail:
      "On a DM: voice call, video call, message search, and a menu for pin, archive, clear, or block. On a channel: search plus Manage for members and invite.",
  },
  {
    title: "Friends and notifications",
    expect: "Accepted friends show up as people you can message. Unread alerts appear on the bell.",
    detail:
      "Friends opens requests, suggestions, and block controls. The bell lists in-app notifications such as friend activity and missed calls.",
  },
];

const DEEP = [
  {
    id: "workspace",
    kicker: "Layout",
    title: "Two panes: list and thread",
    body: "TalkOrbit is not a dashboard of widgets. It is a workspace: conversations on the left, the active thread on the right. Empty state copy on desktop reminds you to pick a DM or channel. Mobile shows one pane at a time so the list never competes with the composer.",
    mock: "sidebar",
  },
  {
    id: "messages",
    kicker: "Messaging",
    title: "Bubbles with a full action set",
    body: "Hover or open a message to reply, react, edit your own text, delete for you or everyone, pin, star, or report. Reply context sticks above the composer until you cancel. Infinite scroll loads older pages as you go up. Search in the header finds text inside that chat only.",
    mock: "thread",
  },
  {
    id: "channels",
    kicker: "Groups",
    title: "Channels are membership-based",
    body: "Only members see channel messages. Creators and admins can add or remove people, promote or demote admins, mute, ban, set an image, copy an invite, leave, or delete. Audit logs live in Manage. This is the same Channels list as the sidebar — not a separate app.",
    mock: "channel",
  },
  {
    id: "calls",
    kicker: "Calls",
    title: "WebRTC from the DM header",
    body: "Voice and video buttons appear on 1:1 chats. The other person sees Incoming call with Accept or Reject. Active calls use an overlay; End call hangs up. Missed calls can show in notifications. Channel calls are not started from the channel header.",
    mock: "call",
  },
];

const FAQS = [
  {
    q: "Do I need a profile before I can chat?",
    a: "Yes. After signup (and after login if the profile was never finished), TalkOrbit sends you to Profile. First and last name are required. Then you enter chat.",
  },
  {
    q: "What is the difference between a DM and a channel?",
    a: "A DM is a private conversation with one other person. A channel is a named group with members, invite codes, and admin tools. Both use the same composer and message history.",
  },
  {
    q: "How do I add someone I do not already talk to?",
    a: "Open Friends to send or accept a request, or use New DM search if they already have an account. You can also join a channel they invited you to.",
  },
  {
    q: "Can I call someone in a channel?",
    a: "Call buttons are on direct message headers (voice and video). Use a 1:1 DM to start a call. Channels are for group text, files, and voice notes.",
  },
  {
    q: "Where do I change language or who can see my photo?",
    a: "Open Settings from the sidebar. Language supports English, Hindi, and Marathi. Privacy controls last seen, profile photo, about, and read receipts. Notification checkboxes cover messages, friends, groups, calls, and sound.",
  },
  {
    q: "What happens if I forget my password?",
    a: "On the login screen, choose Forgot password, enter your email, and follow the reset flow on the same page (including a reset token when the server returns one in development).",
  },
  {
    q: "Are my messages limited to people in the channel?",
    a: "Yes. Channel messages require membership. Direct messages are between the two participants. Blocking a user is available from the DM overflow menu.",
  },
  {
    q: "Why is the main area empty?",
    a: "Nothing is selected yet. Choose a conversation in the sidebar, start a DM, or create/join a channel. On phones you will see the list first; the thread opens after you tap one.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] } },
};

const About = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { userInfo } = useAppStore();
  const [openFaq, setOpenFaq] = useState(0);
  const [active, setActive] = useState("what");
  const signedIn = !!userInfo;

  useEffect(() => {
    const ids = NAV.map((n) => n.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const goPrimary = () => navigate(signedIn ? "/chat" : "/auth");

  return (
    <div className="relative min-h-dvh bg-background text-foreground">
      <AmbientBackground intensity="subtle" className="fixed inset-0 opacity-80" />

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to={signedIn ? "/chat" : "/auth"} aria-label="TalkOrbit home">
            <Logo size="sm" />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="On this page">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150",
                  active === item.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Button size="sm" onClick={() => navigate("/chat")}>
                Open chat
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>
                  Sign in
                </Button>
                <Button size="sm" onClick={() => navigate("/auth")}>
                  Get started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <section className="relative overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
                About TalkOrbit
              </p>
              <h1 className="mt-3 font-display text-[2.4rem] font-bold leading-[1.08] tracking-tight sm:text-5xl">
                Real-time chat for DMs, channels, and calls.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                TalkOrbit is a messaging workspace. Sign in, set a profile, then talk one-to-one
                or in groups — with presence, files, voice notes, and WebRTC calls in the same
                place you already read messages.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={goPrimary}>
                  {signedIn ? "Go to chat" : "Create an account"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#how">See how it works</a>
                </Button>
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              aria-hidden="true"
            >
              <HeroMock />
            </motion.div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <section id="what" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                01 — What is this
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                A chat app for people who talk every day
              </h2>
              <div className="mt-8 grid gap-8 lg:grid-cols-3">
                <article>
                  <h3 className="text-sm font-medium text-foreground">What it is</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    TalkOrbit is a browser chat product: email login, a profile, a conversation
                    list, and a thread. Direct Messages are 1:1. Channels are groups. Both update
                    live through Socket.IO — you do not refresh to see new messages.
                  </p>
                </article>
                <article>
                  <h3 className="text-sm font-medium text-foreground">The problem it solves</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Text, files, voice notes, presence, and calls usually live in separate tools.
                    TalkOrbit keeps them in one workspace so a small team or a circle of friends
                    can stay in one orbit instead of bouncing between apps.
                  </p>
                </article>
                <article>
                  <h3 className="text-sm font-medium text-foreground">Who it is for</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Friends who message often, classmates, and small teams that need named
                    channels plus private DMs. If you need a login, a profile others can recognize,
                    and a list of ongoing conversations — this is the product.
                  </p>
                </article>
              </div>
            </Reveal>
          </section>

          <section id="features" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                02 — Key features
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                What you can actually do
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                These map to screens and menus already in the app — not a roadmap.
              </p>
              <div className="mt-10 grid gap-3 sm:grid-cols-2">
                {FEATURES.map((f) => (
                  <article
                    key={f.name}
                    className="group rounded-xl border border-border bg-card p-5 transition-[border-color,background-color] duration-150 hover:border-primary/30 hover:bg-secondary/40"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
                        <f.icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <h3 className="font-display text-[15px] font-semibold">{f.name}</h3>
                          <span className="text-xs text-muted-foreground">{f.why}</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {f.text}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </Reveal>
          </section>

          <section id="how" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                03 — How it works
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                Account → profile → workspace → thread
              </h2>
              <ol className="mt-10 space-y-0">
                {STEPS.map((step, i) => (
                  <li key={step.n} className="relative grid gap-4 py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-8">
                    {i < STEPS.length - 1 && (
                      <span
                        className="absolute left-[1.15rem] top-14 hidden h-[calc(100%-1.5rem)] w-px bg-border sm:block"
                        aria-hidden
                      />
                    )}
                    <div className="flex items-center gap-3 sm:block">
                      <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card font-mono text-xs text-primary">
                        {step.n}
                      </span>
                      {i < STEPS.length - 1 && (
                        <span className="h-px flex-1 bg-border sm:hidden" aria-hidden />
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>

          <section id="guide" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                04 — How to use
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                First-time walkthrough
              </h2>
              <ol className="mt-10 divide-y divide-border border-y border-border">
                {GUIDE.map((item, i) => (
                  <li key={item.title} className="grid gap-3 py-6 sm:grid-cols-[2.5rem_1fr]">
                    <span className="font-mono text-sm text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="text-[15px] font-medium text-foreground">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                      <p className="mt-2 text-sm text-foreground/90">
                        <span className="text-xs font-medium uppercase tracking-wider text-primary">
                          After this
                        </span>{" "}
                        {item.expect}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>

          <section id="deep" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                05 — Feature deep dive
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                The surfaces you will live in
              </h2>
              <div className="mt-10 space-y-12">
                {DEEP.map((block) => (
                  <article
                    key={block.id}
                    className="grid items-start gap-8 lg:grid-cols-2"
                  >
                    <div className={block.id === "messages" || block.id === "calls" ? "lg:order-2" : ""}>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        {block.kicker}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold">{block.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {block.body}
                      </p>
                    </div>
                    <div aria-hidden="true">
                      {block.mock === "sidebar" && <SidebarMock />}
                      {block.mock === "thread" && <ThreadMock />}
                      {block.mock === "channel" && <ChannelMock />}
                      {block.mock === "call" && <CallMock />}
                    </div>
                  </article>
                ))}
              </div>
            </Reveal>
          </section>

          <section id="journey" className="scroll-mt-20 border-b border-border py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                06 — Example journey
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                Priya sets up a study group
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                A realistic path through the product as it exists today.
              </p>
              <div className="mt-8 space-y-5 border-l border-border pl-6">
                {[
                  "Priya signs up with email on /auth, then completes first name, last name, and a photo on Profile so classmates recognize her.",
                  "In Chat she opens Friends, accepts a request from Arun, then uses New DM to send him a private hello. His header shows Online.",
                  "She taps Create Channel, names it “Chem 201”, and adds Arun plus two others from the member picker. The channel appears under Channels.",
                  "She copies the invite from Manage and sends it to a classmate who is not in her friends list yet. They join with the link icon in the sidebar.",
                  "In Chem 201 she pins the exam date, attaches a PDF, and records a short voice note. Members reply and react in the same thread.",
                  "When Arun has a question she cannot type, she opens their DM and starts a voice call from the header. He accepts on the incoming overlay.",
                  "Later she archives an old DM from the overflow menu, checks the bell for a missed-call notice, and changes language in Settings.",
                ].map((line, i) => (
                  <p key={i} className="relative text-sm leading-relaxed text-muted-foreground">
                    <span className="absolute -left-[1.7rem] top-1.5 h-2 w-2 rounded-full bg-primary" />
                    {line}
                  </p>
                ))}
              </div>
            </Reveal>
          </section>

          <section id="faq" className="scroll-mt-20 py-16 sm:py-20">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                07 — FAQ
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                Questions new users actually have
              </h2>
              <div className="mt-8 divide-y divide-border border-y border-border">
                {FAQS.map((item, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        className="flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:text-primary"
                        onClick={() => setOpenFaq(open ? -1 : i)}
                        aria-expanded={open}
                      >
                        <span className="text-sm font-medium sm:text-[15px]">{item.q}</span>
                        <span className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {open ? "–" : "+"}
                        </span>
                      </button>
                      <div
                        className={cn(
                          "grid transition-[grid-template-rows] duration-200 ease-out",
                          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        )}
                      >
                        <p className="overflow-hidden text-sm leading-relaxed text-muted-foreground">
                          <span className="block pb-4">{item.a}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </section>
        </div>

        <section className="border-t border-border bg-card/50">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-16">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {signedIn ? "Your workspace is ready" : "Ready to open TalkOrbit?"}
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                {signedIn
                  ? "Return to Direct Messages and Channels. Pick a thread or start a new one from the sidebar."
                  : "Create an account, set your name, then start a DM or a channel. That is the whole loop."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={goPrimary}>
                {signedIn ? "Go to chat" : "Get started"}
                <ArrowRight className="h-4 w-4" />
              </Button>
              {signedIn && (
                <Button size="lg" variant="outline" onClick={() => navigate("/settings")}>
                  Settings
                </Button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono">© {new Date().getFullYear()} TalkOrbit</p>
          <div className="flex gap-4">
            <Link className="hover:text-foreground" to="/about">
              About
            </Link>
            <Link className="hover:text-foreground" to={signedIn ? "/chat" : "/auth"}>
              {signedIn ? "Chat" : "Sign in"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

const Reveal = ({ children }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      variants={fadeUp}
      initial={reduceMotion ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
    >
      {children}
    </motion.div>
  );
};

const HeroMock = () => (
  <div className="overflow-hidden rounded-xl border border-border bg-card shadow-lift">
    <div className="flex h-8 items-center gap-1.5 border-b border-border px-3">
      <span className="h-1.5 w-1.5 rounded-full bg-border" />
      <span className="h-1.5 w-1.5 rounded-full bg-border" />
      <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
    </div>
    <div className="grid min-h-[260px] grid-cols-[38%_1fr]">
      <div className="border-r border-border p-3">
        <div className="mb-3 h-2 w-16 rounded bg-primary/40" />
        {["Priya Shah", "Arun Mehta", "Chem 201"].map((name, i) => (
          <div
            key={name}
            className={cn(
              "mb-1.5 flex items-center gap-2 rounded-lg px-2 py-2",
              i === 0 ? "bg-secondary" : ""
            )}
          >
            <div className="relative h-7 w-7 rounded-[28%] bg-muted">
              {i < 2 && (
                <span className="absolute bottom-0 right-0 h-1.5 w-1.5 rounded-full bg-accent" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11px] font-medium">{name}</div>
              <div className="mt-0.5 h-1.5 w-14 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col p-3">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
          <div>
            <div className="text-[11px] font-medium">Priya Shah</div>
            <div className="text-[10px] text-accent">Online</div>
          </div>
          <div className="flex gap-1 text-muted-foreground">
            <Phone className="h-3 w-3" />
            <Video className="h-3 w-3" />
          </div>
        </div>
        <div className="mb-2 ml-auto max-w-[80%] rounded-lg rounded-br-sm bg-primary px-2.5 py-1.5 text-[10px] text-primary-foreground">
          Lab notes are in the channel
        </div>
        <div className="mb-auto max-w-[80%] rounded-lg rounded-bl-sm border border-border bg-secondary px-2.5 py-1.5 text-[10px]">
          Opening Chem 201 now
        </div>
        <div className="mt-3 h-8 rounded-lg border border-border bg-background" />
      </div>
    </div>
  </div>
);

const SidebarMock = () => (
  <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
    <div className="mb-4 flex items-center justify-between text-muted-foreground">
      <span className="text-xs font-medium text-foreground">Sidebar</span>
      <span className="flex gap-2">
        <Bell className="h-3.5 w-3.5" />
        <Users className="h-3.5 w-3.5" />
        <Settings className="h-3.5 w-3.5" />
      </span>
    </div>
    <div className="mb-3 flex h-8 items-center gap-2 rounded-lg border border-border px-2 text-xs text-muted-foreground">
      <Search className="h-3 w-3" />
      Search conversations
    </div>
    <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
      <MessageSquare className="h-3 w-3 text-primary" /> Direct Messages
    </p>
    <p className="mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
      <Hash className="h-3 w-3 text-primary" /> Channels
    </p>
    <p className="text-xs text-muted-foreground">
      Profile, edit, and logout stay pinned at the bottom of this column.
    </p>
  </div>
);

const ThreadMock = () => (
  <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
    <div className="mb-4 space-y-2">
      <div className="ml-auto w-fit rounded-lg rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground">
        Can you pin the syllabus?
      </div>
      <div className="w-fit rounded-lg rounded-bl-sm border border-border bg-secondary px-3 py-2 text-xs">
        Done — starred it too
      </div>
    </div>
    <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground">
      {[
        { icon: Smile, label: "React" },
        { icon: Pin, label: "Pin" },
        { icon: Star, label: "Star" },
        { icon: Paperclip, label: "File" },
        { icon: Mic, label: "Voice" },
        { icon: Archive, label: "Archive" },
      ].map((x) => (
        <span
          key={x.label}
          className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1"
        >
          <x.icon className="h-3 w-3" />
          {x.label}
        </span>
      ))}
    </div>
  </div>
);

const ChannelMock = () => (
  <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
    <div className="mb-3 flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
        <Hash className="h-4 w-4" />
      </div>
      <div>
        <p className="text-sm font-medium">Chem 201</p>
        <p className="text-xs text-muted-foreground">Channel · Manage members</p>
      </div>
    </div>
    <ul className="space-y-2 text-xs text-muted-foreground">
      <li className="flex items-center gap-2">
        <Link2 className="h-3.5 w-3.5 text-primary" /> Invite code to join
      </li>
      <li className="flex items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Admins, mute, ban, logs
      </li>
      <li className="flex items-center gap-2">
        <Users className="h-3.5 w-3.5 text-primary" /> Add or remove members
      </li>
    </ul>
  </div>
);

const CallMock = () => (
  <div className="rounded-xl border border-border bg-card p-6 text-center shadow-soft">
    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-[28%] bg-primary/15 text-primary">
      <Phone className="h-6 w-6" />
    </div>
    <p className="font-display text-sm font-semibold">Incoming call</p>
    <p className="mt-1 text-xs text-muted-foreground">Voice call from a DM</p>
    <div className="mt-4 flex justify-center gap-2">
      <span className="rounded-md bg-destructive px-3 py-1.5 text-[11px] text-destructive-foreground">
        Reject
      </span>
      <span className="rounded-md bg-primary px-3 py-1.5 text-[11px] text-primary-foreground">
        Accept
      </span>
    </div>
  </div>
);

export default About;
