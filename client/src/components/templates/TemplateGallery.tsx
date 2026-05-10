import { useState } from 'react';
import { cn } from '../../lib/cn';
import type { Template } from '../../types';
import { CATEGORIES, type Category } from '../../lib/constants';
import { Chip } from '../ui/Chip';
import { TemplateCard } from './TemplateCard';

interface TemplateGalleryProps {
  templates: Template[];
  onSelect?: (template: Template) => void;
  className?: string;
}

export function TemplateGallery({ templates, onSelect, className }: TemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');

  const filtered =
    selectedCategory === 'all'
      ? templates
      : templates.filter((t) => t.category === selectedCategory);

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Category filter chips */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            selected={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
          >
            <span className="capitalize">{cat}</span>
          </Chip>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-text-muted text-sm text-center py-12">
          No templates in this category.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              layout="grid"
              onClick={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
