'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const [currentLang, setCurrentLang] = useState<'vi' | 'en'>('vi');

  const toggleLanguage = () => {
    const newLang = currentLang === 'vi' ? 'en' : 'vi';
    setCurrentLang(newLang);
    // TODO: Implement actual language switching with next-intl
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center space-x-2"
    >
      <Globe className="h-4 w-4" />
      <span className="text-sm font-medium">
        {currentLang === 'vi' ? 'VI' : 'EN'}
      </span>
    </Button>
  );
}
