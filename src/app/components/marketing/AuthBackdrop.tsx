import { CalendarDays, FileText, FolderKanban, KeyRound, ListChecks, LockKeyhole, Mail, ShieldCheck, UserGroup, Zap } from "lucide-react";
import "./art.css";
import { Ball, Cube, Pill, Ring, Sparkle } from "./Shapes";
import { Bolt, Calendar, ContractDoc, Envelope, Folder, Gear, IconToken, TaskTile } from "./Objects";
import { CompanionOrb, CompanionTip } from "./Companion";
import { cn } from "@/lib/utils";

/** Shared base: porcelain-to-sand wash, a dot grid fading towards the edges, pastel glows
 *  (blue = product, peach = docs, mint = automation, gold = AI). `soft` dims everything. */
const BackdropBase = ({ soft = false }: { soft?: boolean }) => (
  <>
    <div className="absolute inset-0 bg-linear-to-b from-[#f4f8fd] via-[#f9f7f2] to-[#f3efe6] dark:from-[#0b1526] dark:via-[#0d1a2e] dark:to-[#101d31]" />
    <div
      className={cn(
        "absolute inset-0 bg-[radial-gradient(rgba(18,35,60,0.09)_1px,transparent_1.2px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_at_center,black_35%,transparent_80%)] dark:bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1.2px)]",
        soft && "opacity-60",
      )}
    />
    <div className={cn(soft ? "opacity-55" : "opacity-100")}>
      <div className="absolute -left-24 -top-24 size-96 rounded-full bg-[#cfe0f6] opacity-70 blur-3xl dark:opacity-20" />
      <div className="absolute -right-20 top-1/4 size-80 rounded-full bg-[#fbe3d3] opacity-70 blur-3xl dark:opacity-15" />
      <div className="absolute -bottom-28 left-1/4 size-96 rounded-full bg-[#d6f0e4] opacity-60 blur-3xl dark:opacity-15" />
      <div className="absolute -bottom-16 right-[12%] size-72 rounded-full bg-[#f6e6c4] opacity-70 blur-3xl dark:opacity-20" />
    </div>
  </>
);

/**
 * Screen layer for login / signup: the base wash plus only a few accents far from the card.
 * The main art hugs the card itself, see AuthCardFrame.
 */
const AuthBackdrop = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <BackdropBase />
    <div className="absolute inset-0 hidden lg:block">
      <Sparkle size={24} tone="gold" className="mk-twinkle absolute left-[8%] top-[18%]" />
      <Ball size={30} tone="lilac" className="mk-bob-slow absolute bottom-[14%] left-[6%]" />
      <Ring size={54} tone="peach" className="mk-bob absolute right-[6%] top-[16%] [animation-delay:-4s]" />
      <Cube size={44} tone="sapphire" className="mk-bob-slow absolute bottom-[10%] right-[8%] [--r:8deg]" />
    </div>
  </div>
);

export default AuthBackdrop;

const COPY = {
  login: { text: "Welcome back. I'll pick up right where you left off.", thinking: ["Getting your workspace ready…"] },
  signup: { text: "Hi, I'm your BizPilot companion. Let's set up your first project together.", thinking: ["Saying hello…"] },
};

/**
 * Wraps the login / signup card and arranges the art around its border, so it follows the card's
 * size and position at every breakpoint. Most pieces sit *behind* the card (-z-10) and peek out
 * past its edges; only the companion sits *on* the top-right corner, in front.
 * lg+: full ring of objects · md: a lighter ring · phones: small pieces peeking from the edges.
 */
export const AuthCardFrame = ({
  variant,
  className,
  children,
}: {
  variant: "login" | "signup";
  className?: string;
  children: React.ReactNode;
}) => {
  const tip = COPY[variant];
  return (
    <div className={cn("relative isolate mx-auto w-full", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* ---- lg+ ---- */}
        <div className="absolute inset-0 hidden lg:block">
          {/* left edge */}
          <ContractDoc size={112} className="mk-bob absolute -left-[104px] top-[4%] [--r:-8deg]" />
          <IconToken icon={FileText} color="#ac4719" size={40} className="absolute -left-[150px] top-[34%] [animation-delay:-2s]" />
          <TaskTile size={96} tone="blue" className="mk-bob-slow absolute -left-[92px] top-[46%] [--r:6deg]" />
          <Calendar size={82} day="28" className="mk-bob absolute -bottom-[34px] -left-[70px] [--r:-6deg] [animation-delay:-3s]" />
          {/* top edge */}
          <IconToken icon={FolderKanban} color="#1f5596" size={40} className="absolute -top-[32px] left-[14%] [animation-delay:-4s]" />
          <Sparkle size={22} tone="gold" className="mk-twinkle absolute -top-[30px] left-[44%]" />
          {/* right edge */}
          <Gear size={88} tone="mint" className="mk-bob-slow absolute -right-[96px] top-[16%] [--r:10deg]" />
          <Envelope size={92} tone="blue" className="mk-bob absolute -right-[88px] top-[48%] [--r:-6deg] [animation-delay:-2s]" />
          <IconToken icon={UserGroup} color="#6b4fa8" size={38} className="absolute -right-[140px] top-[38%] [animation-delay:-1s]" />
          <Bolt size={54} tone="gold" className="mk-bob absolute -right-[46px] top-[76%] [--r:12deg] [animation-delay:-6s]" />
          {/* bottom edge */}
          <Pill length={70} thickness={24} tone="peach" className="mk-bob absolute -bottom-[26px] right-[22%] [--r:-8deg] [animation-delay:-5s]" />
          <IconToken icon={Zap} color="#16866a" size={36} className="absolute -bottom-[30px] left-[36%] [animation-delay:-3s]" />
        </div>

        {/* ---- md → lg ---- */}
        <div className="absolute inset-0 hidden md:block lg:hidden">
          <ContractDoc size={84} className="mk-bob absolute -left-[74px] top-[6%] [--r:-8deg]" />
          <TaskTile size={74} tone="blue" className="mk-bob-slow absolute -left-[62px] top-[58%] [--r:6deg]" />
          <Gear size={70} tone="mint" className="mk-bob-slow absolute -right-[64px] top-[22%]" />
          <Bolt size={46} tone="gold" className="mk-bob absolute -right-[36px] top-[70%] [--r:12deg]" />
          <IconToken icon={FolderKanban} color="#1f5596" size={36} className="absolute -top-[20px] left-[16%]" />
        </div>

        {/* ---- phones ---- */}
        <div className="absolute inset-0 md:hidden">
          <IconToken icon={FolderKanban} color="#1f5596" size={32} className="absolute -top-[24px] left-5" />
          <IconToken icon={ListChecks} color="#16866a" size={30} className="absolute -bottom-[24px] left-[18%] [animation-delay:-3s]" />
          <IconToken icon={CalendarDays} color="#ac4719" size={30} className="absolute -bottom-[24px] right-[22%] [animation-delay:-2s]" />
        </div>
      </div>

      {children}

      {/* The companion sits on the card's top-right corner (in front); from xl it also speaks */}
      <div aria-hidden className="pointer-events-none absolute -right-3 -top-5 z-10 sm:-right-6 sm:-top-7">
        <CompanionOrb size={56} track className="mk-bob hidden sm:block xl:hidden" />
        <CompanionOrb size={38} className="sm:hidden" />
      </div>
      <div aria-hidden className="pointer-events-none absolute -top-9 left-[calc(100%-34px)] z-10 hidden xl:block">
        <CompanionTip text={tip.text} thinking={tip.thinking} size={58} delay={600} className="w-max max-w-72" />
      </div>
    </div>
  );
};

/** Quieter screen layer for the one-time-code screens: the dimmed base and one far accent */
export const AuthBackdropSoft = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <BackdropBase soft />
    <Sparkle size={20} tone="gold" className="mk-twinkle absolute left-[10%] top-[20%] hidden lg:block" />
  </div>
);

type SoftVariant = "otp" | "forgot" | "reset" | "portal" | "invite" | "onboarding";

/** Pieces per subtle screen (lg/md): each tells the moment's story with one 3D object + two icons */
const SOFT_ART: Record<SoftVariant, React.ReactNode> = {
  // the email that carried the code, a key, a shield
  otp: (
    <>
      <Envelope size={84} tone="blue" className="mk-bob-slow absolute -left-[62px] -top-[40px] [--r:-10deg] opacity-90" />
      <IconToken icon={KeyRound} color="#1f5596" size={36} className="absolute -right-[30px] top-[58%] opacity-90 [animation-delay:-1s]" />
      <IconToken icon={ShieldCheck} color="#16866a" size={34} className="absolute -bottom-[26px] left-[18%] opacity-90 [animation-delay:-3s]" />
    </>
  ),
  // the reset-link email, a padlock, a key
  forgot: (
    <>
      <Envelope size={84} tone="peach" className="mk-bob-slow absolute -left-[62px] -top-[40px] [--r:-10deg] opacity-90" />
      <IconToken icon={LockKeyhole} color="#1f5596" size={36} className="absolute -right-[30px] top-[56%] opacity-90 [animation-delay:-1s]" />
      <IconToken icon={KeyRound} color="#ac4719" size={34} className="absolute -bottom-[26px] left-[20%] opacity-90 [animation-delay:-3s]" />
    </>
  ),
  // a keyring (ring + key), a shield, a padlock
  reset: (
    <>
      <Ring size={70} tone="peach" className="mk-bob-slow absolute -left-[46px] -top-[34px] opacity-90" />
      <IconToken icon={KeyRound} color="#ac4719" size={38} className="absolute -left-[62px] top-[20px] opacity-95 [animation-delay:-2s]" />
      <IconToken icon={ShieldCheck} color="#16866a" size={36} className="absolute -right-[30px] top-[54%] opacity-90 [animation-delay:-1s]" />
      <IconToken icon={LockKeyhole} color="#1f5596" size={34} className="absolute -bottom-[26px] left-[22%] opacity-90 [animation-delay:-3s]" />
    </>
  ),
  // client portal sign-in: the shared folder, a lock, a shield
  portal: (
    <>
      <Folder size={80} tone="blue" className="mk-bob-slow absolute -left-[58px] -top-[38px] [--r:-8deg] opacity-90" />
      <IconToken icon={LockKeyhole} color="#1f5596" size={36} className="absolute -right-[30px] top-[56%] opacity-90 [animation-delay:-1s]" />
      <IconToken icon={ShieldCheck} color="#16866a" size={34} className="absolute -bottom-[26px] left-[20%] opacity-90 [animation-delay:-3s]" />
    </>
  ),
  // team invitation: the invite email, the team, a spark of welcome
  invite: (
    <>
      <Envelope size={84} tone="lilac" className="mk-bob-slow absolute -left-[62px] -top-[40px] [--r:-10deg] opacity-90" />
      <IconToken icon={UserGroup} color="#5537a6" size={36} className="absolute -right-[30px] top-[52%] opacity-90 [animation-delay:-1s]" />
      <Sparkle size={18} tone="gold" className="mk-twinkle absolute -bottom-[14px] left-[24%]" />
    </>
  ),
  // workspace setup: the machinery, a checklist, a bolt to get going
  onboarding: (
    <>
      <Gear size={78} tone="blue" className="mk-bob-slow absolute -left-[56px] -top-[36px] opacity-90" />
      <IconToken icon={ListChecks} color="#a85512" size={36} className="absolute -right-[30px] top-[48%] opacity-90 [animation-delay:-1s]" />
      <IconToken icon={Zap} color="#157a4b" size={34} className="absolute -bottom-[26px] left-[22%] opacity-90 [animation-delay:-3s]" />
    </>
  ),
};

const SOFT_PHONE_ICON: Record<SoftVariant, typeof Mail> = { otp: Mail, forgot: Mail, reset: KeyRound, portal: LockKeyhole, invite: Mail, onboarding: ListChecks };

/**
 * Subtle frame for the account-recovery cards (one-time code, forgot password, reset password):
 * a few pieces tucked behind the card edges, and the companion on the top-right corner with its
 * eyes following the pointer. No speech bubble, so nothing competes with the form.
 */
export const SoftCardFrame = ({
  variant,
  className,
  children,
}: {
  variant: SoftVariant;
  className?: string;
  children: React.ReactNode;
}) => {
  const PhoneIcon = SOFT_PHONE_ICON[variant];
  return (
    <div className={cn("relative isolate mx-auto w-full", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 hidden md:block">{SOFT_ART[variant]}</div>
        <div className="absolute inset-0 md:hidden">
          <IconToken icon={PhoneIcon} color="#1f5596" size={30} className="absolute -top-[22px] left-5 opacity-80" />
        </div>
      </div>
      {children}
      <div aria-hidden className="pointer-events-none absolute -right-2 -top-4 z-10 sm:-right-5 sm:-top-6">
        <CompanionOrb size={48} track className="mk-bob hidden sm:block" />
        <CompanionOrb size={34} className="sm:hidden" />
      </div>
    </div>
  );
};
