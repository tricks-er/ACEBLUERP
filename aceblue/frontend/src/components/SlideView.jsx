export default function SlideView({ slide }) {
  if (!slide) return null;

  const renderElement = (element) => {
    const style = {
      position: 'absolute',
      left: `${element.x}%`,
      top: `${element.y}%`,
      width: `${element.width}%`,
    };

    if (element.type === 'title') {
      return (
        <h2
          key={element.id}
          style={style}
          className="text-balance font-display text-2xl leading-tight text-white drop-shadow-[0_2px_20px_rgba(47,95,255,0.35)] sm:text-4xl"
        >
          {slide.title}
        </h2>
      );
    }

    if (element.type === 'text') {
      return (
        <p
          key={element.id}
          style={style}
          className="text-balance whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base"
        >
          {slide.text}
        </p>
      );
    }

    if (element.type === 'image' && slide.imageUrl) {
      return (
        <img
          key={element.id}
          src={slide.imageUrl}
          alt=""
          style={style}
          className="rounded-lg border border-white/10 object-cover shadow-glow"
          draggable={false}
        />
      );
    }

    return null;
  };

  return (
    <div className="relative h-full w-full">
      {slide.elements.map(renderElement)}
    </div>
  );
}
