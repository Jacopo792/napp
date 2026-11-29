import { AccountSettings } from "@/components/AccountSettings";
import type { AccountPlan } from "@/lib/plan";
import {
  Archive,
  ArchiveRestore,
  ClipboardCopy,
  Columns2,
  Keyboard,
  Maximize2,
  Minimize2,
  FileDown,
  FolderDown,
  AtSign,
  BookOpen,
  Contrast,
  Copy,
  Image,
  Layers,
  Plus,
  LogOut,
  Palette,
  ShieldCheck,
  Timer,
  Type,
  ArrowDownAZ,
  Folder as FolderGlyph,
  Highlighter,
  NotebookText,
  ArrowDownUp,
  CalendarDays,
  ChevronRight,
  Clock3,
  FolderInput,
  ImagePlus,
  Lock,
  LockOpen,
  Monitor,
  MoreHorizontal,
  Moon,
  Pin,
  Printer,
  Search,
  Settings,
  RotateCcw,
  SpellCheck,
  Sun,
  Trash2,
  UserRound,
  Wand2,
  MousePointer2,
  Users,
  X,
} from "@/components/icons";
import { ArchiveOptions } from "@/components/ArchiveOptions";
import { UsageDashboard } from "@/components/UsageDashboard";
import { useUsageAdministrator } from "@/lib/useUsageDashboard";
import { BlockedAccounts } from "@/components/SafetyActions";
import { PageSetupFields, ReferenceFields } from "@/components/WritingMenus";
import type { ArchiveKind, DocumentFeatures, PageSetup } from "@/lib/spaceShape";
import type { SettingsSection } from "@/components/settingsSections";
import { settingsSectionsFor } from "@/components/settingsSectionsFor";
import { FaceStack } from "@/components/SpaceSwitch";
import { Invitations } from "@/components/Invitations";
import type { Space } from "@/lib/spaces";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { forgetSpellings, learnedSpellings } from "@/features/editor/lib/autocorrect";
import {
  AXIS_SPECS,
  PRESETS,
  READING_FACES,
  applyPreset,
  matchingPreset,
  setAxis,
  useAxes,
  type Axes,
} from "@/lib/axes";
import { AUTO_LOCK_CHOICES, AUTO_LOCK_LABELS, type AutoLockMinutes } from "@/lib/autoLock";
import { shortcutsFor, shortcutGroups, keyName } from "@/lib/shortcuts";
import { AvatarCropper } from "@/components/AvatarCropper";
import type { AvatarCrop } from "@/lib/image";
import {
  APPEARANCE_PRESETS,
  DEFAULT_APPEARANCE,
  currentAppearance,
  ICON_STYLES,
  SYSTEM_COLOURS,
  type IconStyle,
  setAppearance,
  setTheme,
  setWallpaper,
  useAppearance,
  type ThemeMode,
} from "@/lib/appearance";
import type { Folder, NoteLock } from "@/lib/types";

import type { ListPreferences } from "@/lib/listPreferences";
import { ContextMenu } from "./ContextMenu";
import type { MenuPoint } from "@/lib/contextMenu";
import { MenuButton } from "./MenuPrimitives";
import { useDismiss } from "./useDismiss";
import {
  PRESENCE_PALETTES,
  type SheetTone,
  type WritingPreferences,
} from "@/lib/writingPreferences";
import { Avatar } from "./WorkspaceMenus";
import { emerge } from "@/lib/motion";
import { WhatsNewPage } from "./WhatsNewPage";
import { ChatSettings } from "./ChatSettings";
/* Settings, in a chunk of its own.
 *
 * It is one panel behind one button, opened rarely and never on the way to a
 * note — and it was riding in the chunk the archive itself is in, so every
 * first load paid for the roster, the invitations, the appearance sliders and
 * the shortcut sheet before it could draw a list of notes. It lives here so
 * `notes.tsx` can ask for it only when somebody opens it. */

function AxisSlider({ spec, axes }: { spec: (typeof AXIS_SPECS)[number]; axes: Axes }) {
  const value = axes[spec.key];
  const fill = ((value - spec.min) / (spec.max - spec.min)) * 100;
  return (
    <label className="settings-field">
      <span>{spec.label}</span>
      <output>
        {spec.key === "leading" ? value.toFixed(2) : value}
        {spec.unit}
      </output>
      <input
        type="range"
        className="axis-range"
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        aria-label={`${spec.label}, ${value}${spec.unit}`}
        onChange={(event) => setAxis(spec.key, Number(event.target.value))}
      />
    </label>
  );
}

/** The anatomy every settings row shares, and the one the profile page will
 *  reuse: a leading glyph, the name of the thing, and the control itself flush
 *  right. The line under the name is for a state — a count, why a control is
 *  off — never for a sentence explaining the row: the name does that. */
function RowLead({ icon, label, hint }: { icon: ReactNode; label: string; hint?: string }) {
  return (
    <>
      <span className="settings-lead" aria-hidden="true">
        {icon}
      </span>
      <span className="settings-label">
        <b>{label}</b>
        {hint ? <small>{hint}</small> : null}
      </span>
    </>
  );
}

/** Veil the row a reader just changed, restarting the fade on each change.
 *  The class is added outside React: no prop owns it, and the row re-renders
 *  with the same className, so React leaves it alone. */
function veilChangedRow(event: { target: EventTarget }) {
  const row = (event.target as Element).closest?.(".appearance-row");
  if (!(row instanceof HTMLElement)) return;
  row.classList.remove("is-changed");
  void row.offsetWidth;
  row.classList.add("is-changed");
}

/** The appearance sliders, on the same control as the reading axes. They were
 *  bare `input[type=range]`, so the browser painted a blue nobody chose — two
 *  tabs of one dialog showing the same control two different ways. */
function AppearanceSlider({
  icon,
  label,
  min,
  max,
  value,
  readout,
  endpoints,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  min: number;
  max: number;
  value: number;
  readout: string;
  endpoints?: readonly [string, string];
  onChange: (value: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  const slider = (
    <input
      type="range"
      className="axis-range"
      style={{ "--fill": `${fill}%` } as React.CSSProperties}
      min={min}
      max={max}
      value={value}
      aria-label={`${label}, ${readout}`}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );
  return (
    <label className="appearance-row is-slider">
      <RowLead icon={icon} label={label} />
      {endpoints ? (
        <span className="appearance-slider-scale">
          <span className="appearance-slider-endpoints" aria-hidden="true">
            <span>{endpoints[0]}</span>
            <span>{endpoints[1]}</span>
          </span>
          {slider}
        </span>
      ) : (
        slider
      )}
      <output>{readout}</output>
    </label>
  );
}

/** A colour that may also be left to the app: Automatic, then the system's
 *  hues, as the Mac offers its highlight and folder colours. */
function SwatchRow({
  icon,
  label,
  value,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="appearance-row swatch-row">
      <RowLead icon={icon} label={label} />
      <span className="swatch-choices" role="radiogroup" aria-label={label}>
        {[{ id: "auto", name: "Automatic" }, ...SYSTEM_COLOURS].map((colour) => (
          <button
            key={colour.id}
            type="button"
            role="radio"
            aria-checked={value === colour.id}
            aria-label={colour.name}
            title={colour.name}
            className={`swatch press ${colour.id === "auto" ? "is-auto" : ""} ${
              value === colour.id ? "is-active" : ""
            }`}
            style={
              colour.id === "auto" ? undefined : ({ "--swatch": colour.id } as React.CSSProperties)
            }
            onClick={() => onChange(colour.id)}
          />
        ))}
      </span>
    </div>
  );
}

/** Liquid Glass, drawn the way the Mac draws it: a white capsule on a bare
 *  track between a clear pane and a tinted one, with no number — how much
 *  glass is a thing to see, not to read. */
function GlassSlider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const valueText = value < 34 ? "Clear" : value > 66 ? "Tinted" : "Balanced";
  return (
    <div className="appearance-row glass-row">
      <RowLead icon={<Layers size={16} />} label="Liquid Glass" />
      <span className="glass-slider">
        <Copy size={18} aria-hidden="true" />
        <span className="glass-slider-track">
          <input
            type="range"
            className="glass-range"
            min={0}
            max={100}
            value={value}
            aria-label="Liquid Glass"
            aria-valuetext={valueText}
            onChange={(event) => onChange(Number(event.target.value))}
          />
          <i style={{ left: "calc(15px + (100% - 30px) / 3)" }} />
          <i style={{ left: "calc(15px + (100% - 30px) * 2 / 3)" }} />
        </span>
        <Copy size={18} aria-hidden="true" />
      </span>
    </div>
  );
}

const ICON_STYLE_NAMES: Record<IconStyle, string> = {
  clear: "Clear",
  tinted: "Tinted",
};

/** A row of mutually exclusive choices, the shape the platform uses for four
 *  or fewer options that fit on one line. */
function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; name: string }[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  return (
    <div className="settings-segment" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          className={`press ${value === option.id ? "is-active" : ""}`}
          onClick={() => onChange(option.id)}
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}

export function SettingsPanel({
  open,
  initialSection,
  kind = "notes",
  document,
  email,
  accountPlan,
  archiveWritable,
  onAccountDeleted,
  reading,
  autoLock,
  profile,
  avatarUrl,
  joinedAt,
  memberCount,
  presenceEnabled,
  collaboratorsVisible,
  proofreaderEnabled,
  autocorrectEnabled,
  writingPreferences,
  profileBusy,
  profileError,
  onNicknameSave,
  onAvatarPick,
  onAvatarRemove,
  spaces,
  currentArchiveId,
  onSwitchArchive,
  onNewArchive,
  onEditArchive,
  selfId,
  avatarUrls,
  invites,
  onCreateInvite,
  onRevokeInvite,
  onLeaveArchive,
  defaultArchiveId,
  onDeleteArchive,
  onPresenceEnabledChange,
  onCollaboratorsVisibleChange,
  onProofreaderEnabledChange,
  onAutocorrectEnabledChange,
  onWritingPreferencesChange,
  onHideArchivedChange,
  onAutoLockChange,
  onClose,
  onLock,
  onSearch,
  onWhatsNewRead,
  whatsNewSeen,
  whatsNewUnseen = false,
}: {
  open: boolean;
  /** The section to open on; Settings otherwise opens on the profile. */
  initialSection?: SettingsSection;
  /** What kind of archive the window is on: Settings shows that kind the
   *  sections and rows it has, and nothing else. */
  kind?: ArchiveKind;
  /** The document's own options and page — the archive's, written for every
   *  member, so they arrive with the way to write them. */
  document?: {
    features: DocumentFeatures;
    page: PageSetup;
    disabled?: boolean;
    onOptions: (features: DocumentFeatures) => void;
    onPage: (page: PageSetup) => void;
  };
  /** The account signed in, which is not the same thing as the notes on screen. */
  email: string;
  accountPlan?: AccountPlan;
  archiveWritable: boolean;
  onAccountDeleted: () => void;
  /** Whose notes the window is currently pointed at. */
  reading: string;
  autoLock: AutoLockMinutes;
  profile: { nickname: string; avatarObject: string | null; hideArchived: boolean };
  /** A local object URL for the picture, resolved by whoever owns the session. */
  avatarUrl: string | null;
  joinedAt?: string;
  memberCount: number;
  presenceEnabled: boolean;
  collaboratorsVisible: boolean;
  proofreaderEnabled: boolean;
  autocorrectEnabled: boolean;
  writingPreferences: WritingPreferences;
  profileBusy: boolean;
  profileError: string;
  onNicknameSave: (nickname: string) => void;
  onAvatarPick: (file: File, crop: AvatarCrop) => void;
  onAvatarRemove: () => void;
  /** Every archive this account is in; the window is open on one of them. */
  spaces: Space[];
  currentArchiveId: string;
  onSwitchArchive: (archiveId: string) => Promise<void>;
  onNewArchive: () => void;
  /** Its maker opens an archive's own sheet from the list to change it. */
  onEditArchive: (archiveId: string) => void;
  /** Members: who is in the archive on screen, who is invited, the way out. */
  selfId: string;
  avatarUrls: Record<string, string | null>;
  invites: { id: string; email: string; expiresAt: string }[];
  onCreateInvite: (email: string) => Promise<string>;
  onRevokeInvite: (inviteId: string) => Promise<void>;
  onLeaveArchive: () => Promise<void>;
  /** The account's first archive, which is never offered for deletion. */
  defaultArchiveId: string | undefined;
  onDeleteArchive: (archiveId: string) => Promise<void>;
  onPresenceEnabledChange: (enabled: boolean) => void;
  onCollaboratorsVisibleChange: (visible: boolean) => void;
  onProofreaderEnabledChange: (enabled: boolean) => void;
  onAutocorrectEnabledChange: (enabled: boolean) => void;
  onWritingPreferencesChange: (next: WritingPreferences) => void;
  onHideArchivedChange: (hideArchived: boolean) => void;
  onAutoLockChange: (minutes: AutoLockMinutes) => void;
  onClose: () => void;
  onLock: () => void;
  /** Settings are searched where everything is: Spotlight, opened on them. */
  onSearch?: () => void;
  /** Release notes live here, beside the version they describe. */
  /** The What's New page was opened: everything on it is read. */
  onWhatsNewRead: () => void;
  /** The last release read before this opening. */
  whatsNewSeen: string;
  whatsNewUnseen?: boolean;
}) {
  const axes = useAxes();
  const preset = matchingPreset(axes);
  const appearance = useAppearance();
  /* An account row may still name a style that was removed; it draws as Clear,
     so that is the one shown as chosen. */
  const iconStyle: IconStyle = ICON_STYLES.includes(appearance.iconStyle)
    ? appearance.iconStyle
    : "clear";
  const [tuning, setTuning] = useState(false);
  const [section, setSection] = useState<SettingsSection>(initialSection ?? "profile");
  const [closing, setClosing] = useState(false);
  /* How many spellings this device has been told to leave alone. Read when the
     panel opens rather than held live: the only thing that changes it while
     the panel is up is the button below, which sets it itself. */
  const [learned, setLearned] = useState(0);
  useEffect(() => {
    if (open) setLearned(learnedSpellings().length);
  }, [open]);
  const [nickname, setNickname] = useState(profile.nickname);
  /** The file waits here while its square is chosen; nothing is uploaded until
   *  the cropper is confirmed. */
  const [cropping, setCropping] = useState<File | null>(null);
  const [spaceStatus, setSpaceStatus] = useState("");
  const [spaceBusy, setSpaceBusy] = useState(false);
  const [deletingSpace, setDeletingSpace] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const wallpaperRef = useRef<HTMLInputElement>(null);
  const [wallpaperError, setWallpaperError] = useState("");

  async function updateWallpaper(file: File | null) {
    setWallpaperError("");
    try {
      await setWallpaper(file);
    } catch {
      setWallpaperError(
        file ? "Could not save the background image." : "Could not remove the background image.",
      );
    }
  }
  const avatarRef = useRef<HTMLInputElement>(null);
  const navList = useRef<HTMLDivElement>(null);
  /* Where the selection sits in the rail. One element that travels, rather than
     a background that appears on the button you clicked and disappears from the
     one you left: the difference is whether the eye is told the selection
     moved, or has to work out that it did. Measured, because the group
     headings between the buttons mean no arithmetic on the index gives the
     right offset. */
  const [marker, setMarker] = useState<{ top: number; height: number } | null>(null);
  /* The marker travels between sections, and must not travel when it is merely
     being corrected. Which of the two this is, is exactly "did the section
     change since the last time it was placed". */
  const placedFor = useRef(section);
  const [travelling, setTravelling] = useState(false);

  /* Re-measured whenever anything in the rail changes size, not only when the
     section changes. Measuring once on open was wrong by ten pixels every
     first open: the effect runs before the rail has settled — the group
     headings restyle when the sans face swaps in, the identity block above
     resizes when the avatar and the nickname arrive. A ResizeObserver over the
     list and its children answers "did anything move?" without having to name
     which of those three it was, and covers the window resize the deps never
     mentioned either.

     And the correction is applied *without* the transition, which is the other
     half and is what was still visible. The marker animates so the eye is told
     the selection moved; a re-measurement is not the selection moving, it is
     the marker admitting it was in the wrong place. Left animated, the first
     open showed the wash sliding ten pixels down into position under "Profile"
     — the fill that looked wrong until you clicked something else. It travels
     when the section changes and is placed instantly the rest of the time. */
  useLayoutEffect(() => {
    if (!open) return;
    const list = navList.current;
    if (!list) return;

    let frame: number | null = null;
    const measure = () => {
      frame = null;
      const active = list.querySelector<HTMLElement>("button.is-active");
      const nextTravelling = placedFor.current !== section;
      placedFor.current = section;
      const nextMarker = active ? { top: active.offsetTop, height: active.offsetHeight } : null;
      setTravelling((current) => (current === nextTravelling ? current : nextTravelling));
      setMarker((current) =>
        current?.top === nextMarker?.top && current?.height === nextMarker?.height
          ? current
          : nextMarker,
      );
    };
    measure();

    /* A theme change can resize every label in this rail. ResizeObserver may
       report each child separately; only the last geometry in a frame matters,
       so measuring each report made rapid clicks visibly chase themselves. */
    const scheduleMeasure = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(measure);
    };

    /* `border-box`, because the change that started all of this was a change of
       padding — and a content box does not notice one, which is why this
       observer sat there watching the exact element that moved and reported
       nothing. */
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(list, { box: "border-box" });
    for (const child of list.children) observer.observe(child, { box: "border-box" });
    return () => {
      observer.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [open, section]);

  useEffect(() => {
    if (!open) {
      setClosing(false);
      setTuning(false);
      setSection("profile");
      setCropping(null);
    }
  }, [open]);

  /* The field follows the stored value while it is not being edited, so a
     nickname written on another device does not sit stale behind this one. */
  useEffect(() => {
    setNickname(profile.nickname);
  }, [profile.nickname]);

  function commitNickname() {
    const trimmed = nickname.trim().slice(0, 40);
    if (trimmed === profile.nickname) return;
    onNicknameSave(trimmed);
  }

  async function spaceAct(work: () => Promise<void>) {
    setSpaceBusy(true);
    setSpaceStatus("");
    try {
      await work();
    } catch (reason) {
      setSpaceStatus(reason instanceof Error ? reason.message : "That did not work");
    } finally {
      setSpaceBusy(false);
    }
  }

  const themeChoices: { id: ThemeMode; name: string }[] = [
    { id: "system", name: "System" },
    { id: "light", name: "Light" },
    { id: "dark", name: "Dark" },
  ];

  const usageAdministrator = useUsageAdministrator(email);
  const sections = settingsSectionsFor(kind, usageAdministrator);
  const isDocument = kind === "document";
  const setWriting = (patch: Partial<WritingPreferences>) =>
    onWritingPreferencesChange({ ...writingPreferences, ...patch });

  const sectionName =
    sections
      .flatMap((group): readonly { id: string; name: string }[] => group.items)
      .find((item) => item.id === section)?.name ?? "Settings";

  /* The sheet leaves the way it came, rather than vanishing between two
     frames: a window that only ever animates in reads as one that was
     interrupted on the way out. The timer is the duration of the exit in the
     stylesheet; reduced motion closes at once. */
  const close = useCallback(() => {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    window.setTimeout(onClose, 160);
  }, [closing, onClose]);

  /* Escape closes it, as it does a sheet. Not while a menu inside it is open
     (that Escape is the menu's), and not when a field has used the key. */
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // `window.`: the `document` prop shadows the global here.
      if (window.document.querySelector('[role="menu"]')) return;
      close();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open, close]);

  if (!open) return null;
  return (
    <div className={`settings-layer ${closing ? "is-closing" : ""}`} role="presentation">
      <button
        type="button"
        aria-label="Close settings"
        className="settings-scrim"
        onClick={close}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="settings-panel glass-sheet"
        ref={arrive}
      >
        <div className="settings-body">
          <nav className="settings-nav" aria-label="Settings sections">
            <div ref={navList} className="settings-nav-list">
              {marker && (
                <span
                  aria-hidden="true"
                  className={`settings-nav-marker ${travelling ? "" : "is-placed"}`}
                  style={{ transform: `translateY(${marker.top}px)`, height: marker.height }}
                />
              )}
              {sections.map((group) => (
                <Fragment key={group.group}>
                  <p className="settings-nav-group">{group.group}</p>
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={section === item.id ? "page" : undefined}
                      className={section === item.id ? "is-active" : ""}
                      onClick={() => setSection(item.id)}
                    >
                      <span className="settings-nav-tile" data-tone={item.tone} aria-hidden="true">
                        {item.icon}
                      </span>
                      {item.name}
                      {item.id === "whats-new" && whatsNewUnseen && (
                        <span className="settings-nav-dot" aria-label="Unread" />
                      )}
                    </button>
                  ))}
                </Fragment>
              ))}
            </div>

            {/* Leaving is not a section of Settings, so it does not sit in the
                list of them — it sits under the list, at the bottom of the
                column, which is where an application has put "sign out" for
                thirty years. The summary opposite keeps the sentence about
                what leaving costs; this is the door. */}
            <button type="button" className="settings-nav-signout press" onClick={onLock}>
              <Lock size={16} />
              Sign out
            </button>
          </nav>

          <div className="settings-content">
            {/* The pane names what it holds, the way System Settings does —
                a big "Settings" over everything, with a sentence under it,
                named the window rather than the page you were on. */}
            {/* Who this is, and the way out of the window, in a band above
                the page; the page's own name below it, large, with the way
                to find any setting beside it. */}
            <header className="settings-header">
              <div className="settings-identity">
                <Avatar url={avatarUrl} name={profile.nickname} email={email} />
                <div className="min-w-0">
                  <b>{profile.nickname || email.split("@")[0]}</b>
                  <small>{email}</small>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                className="round-close press ml-auto"
                onClick={close}
              >
                <X size={18} />
              </button>
            </header>
            <div className="settings-title-row">
              <h2 id="settings-title">{sectionName}</h2>
              {onSearch && (
                <button type="button" className="settings-search press" onClick={onSearch}>
                  <Search size={14} />
                  Search settings
                </button>
              )}
            </div>
            <div
              className="settings-scroll"
              onChange={veilChangedRow}
              onClick={(event) => {
                if ((event.target as Element).closest(".settings-segment button"))
                  veilChangedRow(event);
              }}
            >
              {section === "profile" && (
                <section>
                  <div className="profile-portrait">
                    <Avatar url={avatarUrl} name={profile.nickname} email={email} large />
                    <b>{profile.nickname || email.split("@")[0]}</b>
                    <small>{email}</small>
                    <input
                      ref={avatarRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setCropping(file);
                        event.target.value = "";
                      }}
                    />
                    <div className="profile-portrait-actions">
                      <button
                        type="button"
                        disabled={profileBusy}
                        onClick={() => avatarRef.current?.click()}
                      >
                        {profile.avatarObject ? "Change picture" : "Add a picture"}
                      </button>
                      {profile.avatarObject && (
                        <button
                          type="button"
                          className="is-danger"
                          disabled={profileBusy}
                          onClick={onAvatarRemove}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="appearance-controls">
                    <div className="appearance-row profile-row">
                      <RowLead icon={<UserRound size={16} />} label="Nickname" />
                      <input
                        className="profile-field"
                        value={nickname}
                        maxLength={40}
                        placeholder={email.split("@")[0]}
                        aria-label="Nickname"
                        disabled={profileBusy}
                        onChange={(event) => setNickname(event.target.value)}
                        onBlur={commitNickname}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") event.currentTarget.blur();
                          if (event.key === "Escape" && nickname !== profile.nickname) {
                            event.preventDefault();
                            setNickname(profile.nickname);
                          }
                        }}
                      />
                    </div>

                    <div className="appearance-row profile-row">
                      <RowLead icon={<Users size={16} />} label="Group" />
                      <button
                        type="button"
                        className="space-list-button press"
                        onClick={() => setSection("members")}
                      >
                        {memberCount} {memberCount === 1 ? "member" : "members"}
                      </button>
                    </div>

                    {/* The two facts the summary column carried and no section
                      did. They are facts about this account, so this is where
                      they were always going to end up. */}
                    <div className="appearance-row profile-row">
                      <RowLead icon={<Layers size={16} />} label="Reading" />
                      <span className="profile-static">{reading}</span>
                    </div>

                    {joinedAt && (
                      <div className="appearance-row profile-row">
                        <RowLead icon={<CalendarDays size={16} />} label="Member since" />
                        <span className="profile-static">
                          {new Date(joinedAt).toLocaleDateString(undefined, {
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  {profileError && (
                    <p className="profile-note text-danger" role="alert">
                      {profileError}
                    </p>
                  )}
                  <BlockedAccounts />
                </section>
              )}

              {section === "account" && (
                <section>
                  <AccountSettings email={email} plan={accountPlan} onErased={onAccountDeleted} />
                </section>
              )}

              {section === "appearance" && (
                <section>
                  <div className="appearance-controls">
                    <div className="appearance-row">
                      <RowLead icon={<Monitor size={16} />} label="Theme" />
                      <Segmented
                        label="Theme"
                        value={appearance.theme}
                        options={themeChoices.map(({ id, name }) => ({ id, name }))}
                        onChange={(id) => setTheme(id as ThemeMode)}
                      />
                    </div>
                  </div>

                  {(["dark", "light"] as const).map((theme) => (
                    <Fragment key={theme}>
                      <h3>{theme === "dark" ? "Dark" : "Light"}</h3>
                      <div
                        className="palette-presets"
                        role="group"
                        aria-label={theme === "dark" ? "Dark palettes" : "Light palettes"}
                      >
                        {APPEARANCE_PRESETS.filter((palette) => palette.theme === theme).map(
                          (palette) => {
                            const active =
                              appearance.accent === palette.accent &&
                              appearance.background === palette.background &&
                              appearance.foreground === palette.foreground;
                            return (
                              <button
                                key={palette.id}
                                type="button"
                                aria-pressed={active}
                                className={active ? "is-active" : ""}
                                onClick={() => {
                                  setAppearance({
                                    ...currentAppearance(),
                                    theme: palette.theme,
                                    accent: palette.accent,
                                    background: palette.background,
                                    foreground: palette.foreground,
                                  });
                                }}
                              >
                                {/* The palette as a window in small: its sidebar,
                                    three lines of text and its accent. */}
                                <span
                                  className="palette-tile"
                                  aria-hidden="true"
                                  style={
                                    {
                                      "--palette-bg": palette.background,
                                      "--palette-fg": palette.foreground,
                                      "--palette-accent": palette.accent,
                                    } as React.CSSProperties
                                  }
                                >
                                  <i />
                                  <i />
                                  <i />
                                  <i />
                                </span>
                                {palette.name}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </Fragment>
                  ))}

                  <div className="appearance-controls">
                    <AppearanceSlider
                      icon={<Contrast size={16} />}
                      label="Contrast"
                      min={20}
                      max={80}
                      value={appearance.contrast}
                      readout={`${appearance.contrast}`}
                      onChange={(contrast) => setAppearance({ ...appearance, contrast })}
                    />

                    <div className="appearance-row wallpaper-row">
                      <RowLead icon={<Image size={16} />} label="Background image" />
                      <input
                        ref={wallpaperRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) void updateWallpaper(file);
                          event.target.value = "";
                        }}
                      />
                      <span className="wallpaper-actions">
                        {appearance.wallpaper && (
                          <button type="button" onClick={() => void updateWallpaper(null)}>
                            Remove
                          </button>
                        )}
                        <button type="button" onClick={() => wallpaperRef.current?.click()}>
                          <ImagePlus size={16} /> Choose
                        </button>
                      </span>
                    </div>
                    {wallpaperError && (
                      <p className="profile-note text-danger" role="alert">
                        {wallpaperError}
                      </p>
                    )}

                    {appearance.wallpaper && (
                      <>
                        <div className="appearance-row">
                          <RowLead icon={<Image size={16} />} label="Image fit" />
                          <Segmented
                            label="Image fit"
                            value={appearance.wallpaperFit}
                            options={[
                              { id: "cover", name: "Fill" },
                              { id: "contain", name: "Fit" },
                            ]}
                            onChange={(id) =>
                              setAppearance({
                                ...appearance,
                                wallpaperFit: id as "cover" | "contain",
                              })
                            }
                          />
                        </div>
                        <AppearanceSlider
                          icon={<Contrast size={16} />}
                          label="Darken image"
                          min={0}
                          max={80}
                          value={appearance.wallpaperDim}
                          readout={`${appearance.wallpaperDim}%`}
                          onChange={(wallpaperDim) =>
                            setAppearance({ ...appearance, wallpaperDim })
                          }
                        />
                        <AppearanceSlider
                          icon={<Layers size={16} />}
                          label="Blur"
                          min={0}
                          max={20}
                          value={appearance.wallpaperBlur}
                          readout={`${appearance.wallpaperBlur}px`}
                          endpoints={["Unblur", "Blur"]}
                          onChange={(wallpaperBlur) =>
                            setAppearance({ ...appearance, wallpaperBlur })
                          }
                        />
                      </>
                    )}
                  </div>

                  {isDocument && (
                    <>
                      <h3>Sheet</h3>
                      <div className="appearance-controls">
                        <div className="appearance-row">
                          <RowLead icon={<Contrast size={16} />} label="Sheet" />
                          <Segmented
                            label="Sheet"
                            value={writingPreferences.sheetTone}
                            options={[
                              { id: "theme", name: "Follow the theme" },
                              { id: "paper", name: "Always paper" },
                              { id: "dark", name: "Always dark" },
                            ]}
                            onChange={(id) => setWriting({ sheetTone: id as SheetTone })}
                          />
                        </div>
                        {writingPreferences.sheetTone !== "paper" && (
                          <label className="appearance-row">
                            <RowLead icon={<Contrast size={16} />} label="Adapt text colours" />
                            <input
                              type="checkbox"
                              role="switch"
                              checked={writingPreferences.adaptInk}
                              onChange={(event) => setWriting({ adaptInk: event.target.checked })}
                            />
                          </label>
                        )}
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    className="settings-reset"
                    onClick={() =>
                      void setWallpaper(null).then(() => {
                        /* Appearance only: Style's icons, highlight and material stay. */
                        const { theme, accent, background, foreground, contrast } =
                          DEFAULT_APPEARANCE;
                        const { wallpaperDim, wallpaperBlur, wallpaperFit } = DEFAULT_APPEARANCE;
                        setAppearance({
                          ...currentAppearance(),
                          theme,
                          accent,
                          background,
                          foreground,
                          contrast,
                          wallpaperDim,
                          wallpaperBlur,
                          wallpaperFit,
                        });
                      })
                    }
                  >
                    Reset appearance
                  </button>
                </section>
              )}

              {section === "style" && (
                <section>
                  <h3>Icons</h3>
                  <div className="appearance-controls">
                    <div className="appearance-row">
                      <RowLead icon={<NotebookText size={16} />} label="Icon style" />
                      <Segmented
                        label="Icon style"
                        value={iconStyle}
                        options={ICON_STYLES.map((style) => ({
                          id: style,
                          name: ICON_STYLE_NAMES[style],
                        }))}
                        onChange={(id) =>
                          setAppearance({ ...appearance, iconStyle: id as IconStyle })
                        }
                      />
                    </div>
                  </div>

                  <h3>Colour</h3>
                  <div className="appearance-controls">
                    {iconStyle === "tinted" && (
                      <SwatchRow
                        icon={<Palette size={16} />}
                        label="Tint colour"
                        value={appearance.iconTint}
                        onChange={(iconTint) => setAppearance({ ...appearance, iconTint })}
                      />
                    )}
                    {!isDocument && (
                      <SwatchRow
                        icon={<FolderGlyph size={16} />}
                        label="Folder colour"
                        value={appearance.folderColour}
                        onChange={(folderColour) => setAppearance({ ...appearance, folderColour })}
                      />
                    )}
                    <SwatchRow
                      icon={<Highlighter size={16} />}
                      label="Text highlight colour"
                      value={appearance.highlight}
                      onChange={(highlight) => setAppearance({ ...appearance, highlight })}
                    />
                  </div>

                  <h3>Material</h3>
                  <div className="appearance-controls">
                    <div className="appearance-row">
                      <RowLead icon={<Layers size={16} />} label="Sidebar" />
                      <Segmented
                        label="Material"
                        value={
                          appearance.frosted
                            ? "frosted"
                            : appearance.translucentSidebar
                              ? "translucent"
                              : "solid"
                        }
                        options={[
                          { id: "solid", name: "Solid" },
                          { id: "translucent", name: "Translucent" },
                          { id: "frosted", name: "Frosted" },
                        ]}
                        onChange={(id) =>
                          setAppearance({
                            ...appearance,
                            translucentSidebar: id !== "solid",
                            frosted: id === "frosted",
                          })
                        }
                      />
                    </div>

                    {(appearance.translucentSidebar || appearance.frosted) && (
                      <GlassSlider
                        value={appearance.glass}
                        onChange={(glass) => setAppearance({ ...appearance, glass })}
                      />
                    )}
                  </div>
                </section>
              )}

              {section === "reading" && (
                <section>
                  <div className="settings-specimen" aria-hidden="true">
                    <p>
                      The point is not their size. It is the structure underneath, and what it
                      allows one family to hold.
                    </p>
                  </div>
                  <div className="appearance-controls">
                    <div className="appearance-row">
                      <RowLead icon={<Type size={16} />} label="Typeface" />
                      <Segmented
                        label="Reading face"
                        value={axes.face}
                        options={READING_FACES.map(({ id, name }) => ({ id, name }))}
                        onChange={(id) => setAxis("face", id === "system" ? "system" : "serif")}
                      />
                    </div>
                    <div className="appearance-row">
                      <RowLead icon={<BookOpen size={16} />} label="Layout" />
                      <Segmented
                        label="Reading preset"
                        value={preset?.id ?? null}
                        options={PRESETS.map((item) => ({ id: item.id, name: item.name }))}
                        onChange={(id) => {
                          const chosen = PRESETS.find((item) => item.id === id);
                          if (chosen) applyPreset(chosen);
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`settings-disclosure press ${tuning ? "is-open" : ""}`}
                    aria-expanded={tuning}
                    onClick={() => setTuning((current) => !current)}
                  >
                    <ChevronRight size={16} />
                    <span>Fine-tune</span>
                    <small>{preset ? preset.name : "Custom"}</small>
                  </button>
                  {tuning && (
                    <div className="settings-sliders">
                      {AXIS_SPECS.map((spec) => (
                        <AxisSlider key={spec.key} spec={spec} axes={axes} />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {section === "document" && document && (
                <section>
                  <h3>Options</h3>
                  <ArchiveOptions
                    features={document.features}
                    disabled={document.disabled}
                    onChange={document.onOptions}
                  />
                  <h3>Page</h3>
                  <div className="appearance-controls settings-page-setup">
                    <PageSetupFields
                      page={document.page}
                      disabled={document.disabled}
                      onChange={document.onPage}
                    />
                  </div>
                  <h3>References</h3>
                  <div className="appearance-controls settings-page-setup">
                    <ReferenceFields
                      page={document.page}
                      footnotes={document.features.footnotes}
                      citations={document.features.citations}
                      disabled={document.disabled}
                      onChange={document.onPage}
                    />
                  </div>
                </section>
              )}

              {section === "writing" && (
                <section>
                  <div className="appearance-controls">
                    {/* Two corrections, and they are not the same kind of thing.
                      This one is a dictionary and it acts on its own as you
                      write, so it is the one that needs a switch somebody can
                      find; the one below is a model, and it only ever runs
                      from a deliberate click on a selection. */}
                    <label className="appearance-row">
                      <RowLead
                        icon={<Wand2 size={16} />}
                        label="Correct as I type"
                        hint={
                          learned === 0
                            ? undefined
                            : `${learned} ${learned === 1 ? "spelling" : "spellings"} kept as yours`
                        }
                      />
                      <input
                        type="checkbox"
                        role="switch"
                        checked={autocorrectEnabled}
                        onChange={(event) => onAutocorrectEnabledChange(event.target.checked)}
                      />
                    </label>
                    {/* The only way back from a correction refused by accident.
                      It is a row rather than a line of explanation under the
                      switch above, because it is a thing you press. */}
                    {learned > 0 && (
                      <div className="appearance-row">
                        <RowLead icon={<RotateCcw size={16} />} label="Words you kept" />
                        <button
                          type="button"
                          className="settings-row-action press"
                          onClick={() => {
                            forgetSpellings();
                            setLearned(0);
                          }}
                        >
                          Forget {learned}
                        </button>
                      </div>
                    )}
                    <label className="appearance-row">
                      <RowLead icon={<SpellCheck size={16} />} label="Proofreading" />
                      <input
                        type="checkbox"
                        role="switch"
                        checked={proofreaderEnabled}
                        onChange={(event) => onProofreaderEnabledChange(event.target.checked)}
                      />
                    </label>
                  </div>

                  {isDocument && (
                    <>
                      <h3>While writing</h3>
                      <div className="appearance-controls">
                        <label className="appearance-row">
                          <RowLead icon={<Clock3 size={16} />} label="Words today" />
                          <input
                            type="checkbox"
                            role="switch"
                            checked={writingPreferences.writingStats}
                            onChange={(event) => setWriting({ writingStats: event.target.checked })}
                          />
                        </label>
                      </div>
                    </>
                  )}

                  <h3>Live presence</h3>
                  <div
                    className="presence-palette-picker"
                    role="radiogroup"
                    aria-label="Live presence palette"
                  >
                    {PRESENCE_PALETTES.map((palette) => (
                      <button
                        key={palette.id}
                        type="button"
                        role="radio"
                        aria-checked={writingPreferences.presencePalette === palette.id}
                        className={
                          writingPreferences.presencePalette === palette.id ? "is-active" : ""
                        }
                        onClick={() =>
                          onWritingPreferencesChange({
                            ...writingPreferences,
                            presencePalette: palette.id,
                          })
                        }
                      >
                        <i style={{ background: palette.color }} aria-hidden="true" />
                        {palette.name}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {section === "chat" && (
                <ChatSettings preferences={writingPreferences} onChange={setWriting} />
              )}

              {/* The keys, where somebody looking for a setting will find them.
                The same list the `?` sheet shows, from the same place — two
                copies of this would be one copy and one lie. */}
              {section === "whats-new" && (
                <WhatsNewPage seen={whatsNewSeen} onRead={onWhatsNewRead} />
              )}

              {section === "usage" && usageAdministrator && <UsageDashboard />}

              {section === "shortcuts" && (
                <section>
                  {shortcutGroups(kind).map((group) => (
                    <Fragment key={group}>
                      <h3>{group}</h3>
                      <div className="appearance-controls">
                        {shortcutsFor(kind)
                          .filter((entry) => entry.group === group)
                          .map((entry) => (
                            <div key={`${entry.keys}-${entry.what}`} className="appearance-row">
                              <span className="settings-label">
                                <b>{entry.what}</b>
                              </span>
                              <kbd className="settings-key">{keyName(entry.keys)}</kbd>
                            </div>
                          ))}
                      </div>
                    </Fragment>
                  ))}
                </section>
              )}

              {section === "security" && (
                <section>
                  <dl className="settings-facts">
                    <div>
                      <span className="settings-lead" aria-hidden="true">
                        <ShieldCheck size={16} />
                      </span>
                      <span className="settings-label">
                        <dt>Storage</dt>
                        <dd>Protected by your account</dd>
                      </span>
                    </div>
                    <div>
                      <span className="settings-lead" aria-hidden="true">
                        <BookOpen size={16} />
                      </span>
                      <span className="settings-label">
                        <dt>Reading</dt>
                        <dd>{reading}</dd>
                      </span>
                    </div>
                  </dl>
                  <h3>Signing out</h3>
                  <div className="appearance-controls">
                    <div className="appearance-row">
                      <RowLead icon={<Timer size={16} />} label="Sign out when idle" />
                      <Segmented
                        label="Sign out when idle"
                        value={String(autoLock)}
                        options={AUTO_LOCK_CHOICES.map((minutes) => ({
                          id: String(minutes),
                          name: AUTO_LOCK_LABELS[minutes],
                        }))}
                        onChange={(id) => onAutoLockChange(Number(id) as AutoLockMinutes)}
                      />
                    </div>
                  </div>

                  <h3>Privacy</h3>
                  <div className="appearance-controls">
                    {/* Two switches, and they are not two halves of one thing.
                      This one is the archive-wide roster: the mark on a face
                      that says somebody is here at all. It is mutual, because
                      the channel is joined only while publishing. */}
                    <label className="appearance-row">
                      <RowLead icon={<Users size={16} />} label="Show me in the roster" />
                      <input
                        type="checkbox"
                        role="switch"
                        checked={presenceEnabled}
                        onChange={(event) => onPresenceEnabledChange(event.target.checked)}
                      />
                    </label>

                    {/* And this one is the note you have open. Being on a note
                      both of you may write is not a disclosure, so it is on by
                      default and it is about what you are shown rather than
                      about what you give away. */}
                    <label className="appearance-row">
                      <RowLead
                        icon={<MousePointer2 size={16} />}
                        label={
                          isDocument ? "Collaborators in the document" : "Collaborators in notes"
                        }
                      />
                      <input
                        type="checkbox"
                        role="switch"
                        checked={collaboratorsVisible}
                        onChange={(event) => onCollaboratorsVisibleChange(event.target.checked)}
                      />
                    </label>

                    {/* The one row here that is not a preference. Postgres reads
                      this column back when the other member's client asks for
                      notes, so switching it on withholds the rows rather than
                      hiding them after they arrive. */}
                    {!isDocument && (
                      <label className="appearance-row">
                        <RowLead icon={<Archive size={16} />} label="Keep archived notes private" />
                        <input
                          type="checkbox"
                          role="switch"
                          checked={profile.hideArchived}
                          onChange={(event) => onHideArchivedChange(event.target.checked)}
                        />
                      </label>
                    )}
                  </div>
                </section>
              )}

              {section === "members" &&
                (() => {
                  const space = spaces.find((one) => one.archiveId === currentArchiveId);
                  if (!space) return null;
                  const taken = space.members.length + invites.length;
                  /* As the archive's sheet: whoever made a second archive
                     deletes it rather than leaving it to the others. */
                  const mayLeave =
                    space.members.length > 1 &&
                    !(space.createdBy === selfId && space.archiveId !== defaultArchiveId);
                  return (
                    <section>
                      <h3>
                        {space.name} · {taken} of {space.seatLimit} seats
                      </h3>
                      <div className="appearance-controls">
                        {space.members.map((member) => (
                          <div key={member.userId} className="appearance-row">
                            <Avatar
                              url={avatarUrls[member.userId] ?? null}
                              name={member.nickname}
                              email={member.userId === selfId ? email : ""}
                              compact
                            />
                            <span className="settings-label">
                              <b>{member.nickname || "Member"}</b>
                            </span>
                            {member.userId === selfId && (
                              <span className="space-list-current">You</span>
                            )}
                          </div>
                        ))}
                      </div>

                      <Invitations
                        invites={invites}
                        seatsFull={taken >= space.seatLimit}
                        canManage={archiveWritable}
                        onCreate={onCreateInvite}
                        onRevoke={onRevokeInvite}
                      />

                      {mayLeave && (
                        <button
                          type="button"
                          className={`space-list-new is-danger press ${leaving ? "is-confirm" : ""}`}
                          disabled={spaceBusy}
                          onBlur={() => setLeaving(false)}
                          onClick={() => {
                            if (!leaving) return setLeaving(true);
                            setLeaving(false);
                            void spaceAct(onLeaveArchive);
                          }}
                        >
                          <LogOut size={16} />
                          {leaving ? "Leave — press again" : "Leave this group"}
                        </button>
                      )}
                      {spaceStatus && (
                        <p className="profile-note text-danger" role="alert">
                          {spaceStatus}
                        </p>
                      )}
                    </section>
                  );
                })()}

              {section === "spaces" && (
                <section>
                  <h3>Your groups</h3>
                  <div className="appearance-controls space-list">
                    {spaces.map((space) => {
                      const here = space.archiveId === currentArchiveId;
                      const confirming = deletingSpace === space.archiveId;
                      return (
                        <div key={space.archiveId} className="appearance-row">
                          <FaceStack members={space.members} />
                          <span className="settings-label">
                            <b>{space.name}</b>
                            <small>
                              {space.kind === "document" ? "Book" : "Notes"}
                              {" · "}
                              {space.members.length === 1
                                ? "1 member"
                                : `${space.members.length} members`}
                            </small>
                          </span>
                          {here ? (
                            <span className="space-list-current">Current</span>
                          ) : (
                            <button
                              type="button"
                              className="space-list-button press"
                              disabled={spaceBusy}
                              onClick={() => void spaceAct(() => onSwitchArchive(space.archiveId))}
                            >
                              Open
                            </button>
                          )}
                          {space.createdBy === selfId && (
                            <button
                              type="button"
                              className="space-list-button is-edit press"
                              disabled={spaceBusy}
                              onClick={() => onEditArchive(space.archiveId)}
                            >
                              Edit
                            </button>
                          )}
                          {space.archiveId !== defaultArchiveId && (
                            <button
                              type="button"
                              className={`space-list-button is-danger press ${
                                confirming ? "is-confirm" : ""
                              }`}
                              disabled={spaceBusy}
                              aria-label={`Delete ${space.name}`}
                              onBlur={() => confirming && setDeletingSpace(null)}
                              onClick={() => {
                                if (!confirming) return setDeletingSpace(space.archiveId);
                                setDeletingSpace(null);
                                void spaceAct(() => onDeleteArchive(space.archiveId));
                              }}
                            >
                              {confirming ? "Delete" : <Trash2 size={15} />}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="space-list-new press"
                    disabled={spaceBusy}
                    onClick={onNewArchive}
                  >
                    <Plus size={16} />
                    New group…
                  </button>
                  {spaceStatus && (
                    <p className="profile-note text-danger" role="alert">
                      {spaceStatus}
                    </p>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>
      </section>

      {cropping && (
        <AvatarCropper
          file={cropping}
          busy={profileBusy}
          onCancel={() => setCropping(null)}
          onConfirm={(crop) => {
            onAvatarPick(cropping, crop);
            setCropping(null);
          }}
        />
      )}
    </div>
  );
}

/* Settings settles in with a short rise and a fade. Stable, so it runs once. */
const arrive = (el: HTMLElement | null) => emerge(el);
