import { MessageCircle, ExternalLink, User } from 'lucide-react';

export default function TeamMemberCard({ member }) {
  return (
    <div className="group rounded-xl border border-white/[0.08] bg-white/[0.02] p-6 text-center transition hover:border-accent/30 hover:bg-white/[0.035]">
      <div className="mx-auto mb-4 h-20 w-20 overflow-hidden rounded-full border-2 border-accent/30 bg-white/[0.04] shadow-glow">
        {member.avatarUrl ? (
          <img src={member.avatarUrl} alt={member.name} className="h-full w-full object-cover" draggable={false} />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            <User size={28} />
          </div>
        )}
      </div>

      <h3 className="font-display text-base tracking-tight text-white">{member.name}</h3>
      {member.role && (
        <p className="mt-0.5 text-[11px] font-semibold tracking-[0.16em] text-accent-light">{member.role}</p>
      )}
      {member.bio && <p className="mt-3 text-[13px] leading-relaxed text-muted">{member.bio}</p>}

      {(member.discordUrl || member.socialUrl) && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {member.discordUrl && (
            <a
              href={member.discordUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-white/10 p-2 text-muted transition hover:border-white/25 hover:text-white"
              aria-label="Discord"
            >
              <MessageCircle size={14} />
            </a>
          )}
          {member.socialUrl && (
            <a
              href={member.socialUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-white/10 p-2 text-muted transition hover:border-white/25 hover:text-white"
              aria-label="Réseau social"
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
