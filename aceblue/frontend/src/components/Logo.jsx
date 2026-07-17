export default function Logo({ size = 40, withText = false, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src="/logo-icon.png"
        alt="ACE BLUE"
        style={{ height: size, width: 'auto' }}
        className="select-none drop-shadow-[0_0_14px_rgba(47,95,255,0.45)]"
        draggable={false}
      />
      {withText && (
        <div className="leading-none">
          <div className="font-display text-base tracking-tight text-white">ACE BLUE</div>
          <div className="text-[10px] font-semibold tracking-[0.3em] text-muted">ROLEPLAY</div>
        </div>
      )}
    </div>
  );
}
