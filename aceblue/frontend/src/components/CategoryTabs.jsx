import { getIcon } from './icons.js';

export default function CategoryTabs({ categories, activeId, onSelect }) {
  return (
    <div className="border-b border-white/[0.06]">
      <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 sm:gap-7">
        {categories.map((category) => {
          const Icon = getIcon(category.icon);
          const active = category.id === activeId;
          return (
            <button
              key={category.id}
              onClick={() => onSelect(category.id)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-1 py-3.5 text-xs font-semibold tracking-[0.14em] transition ${
                active
                  ? 'border-accent text-white'
                  : 'border-transparent text-muted hover:text-white/80'
              }`}
            >
              <Icon size={14} />
              {category.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
