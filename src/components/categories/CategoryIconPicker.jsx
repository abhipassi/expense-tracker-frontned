import { CATEGORY_ICON_OPTIONS, CATEGORY_COLOR_OPTIONS, getCategoryIcon } from '@/lib/categoryIcons';
import { cn } from '@/lib/utils';

export function CategoryIconPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-8 gap-1.5" role="radiogroup" aria-label="Icon">
      {CATEGORY_ICON_OPTIONS.map((name) => {
        const Icon = getCategoryIcon(name);
        const active = value === name;
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={name.replace(/-/g, ' ')}
            onClick={() => onChange(name)}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground',
              active && 'border-primary bg-primary/10 text-primary'
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}

export function CategoryColorPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Color">
      {CATEGORY_COLOR_OPTIONS.map((color) => {
        const active = value === color;
        return (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={color}
            onClick={() => onChange(color)}
            className={cn(
              'h-7 w-7 rounded-full ring-offset-2 ring-offset-background transition-shadow',
              active && 'ring-2 ring-foreground'
            )}
            style={{ backgroundColor: color }}
          />
        );
      })}
    </div>
  );
}
