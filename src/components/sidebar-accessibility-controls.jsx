import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Type, Plus, Minus, RotateCcw, Settings, Eye, Palette, Focus, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SidebarAccessibilityControls({ className, ...props }) {
  const [fontSize, setFontSize] = useState(100); // Percentage
  const [isExpanded, setIsExpanded] = useState(false);
  const [colorblindFilter, setColorblindFilter] = useState('none');
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Load saved settings from localStorage on component mount
  useEffect(() => {
    const savedFontSize = localStorage.getItem('accessibility-font-size');
    const savedColorblindFilter = localStorage.getItem('accessibility-colorblind-filter');
    const savedHighContrast = localStorage.getItem('accessibility-high-contrast');
    const savedReducedMotion = localStorage.getItem('accessibility-reduced-motion');

    if (savedFontSize) {
      const size = parseInt(savedFontSize);
      setFontSize(size);
      applyFontSize(size);
    }

    if (savedColorblindFilter) {
      setColorblindFilter(savedColorblindFilter);
      applyColorblindFilter(savedColorblindFilter);
    }

    if (savedHighContrast) {
      const contrast = savedHighContrast === 'true';
      setHighContrast(contrast);
      applyHighContrast(contrast);
    }

    if (savedReducedMotion) {
      const motion = savedReducedMotion === 'true';
      setReducedMotion(motion);
      applyReducedMotion(motion);
    }
  }, []);

  // Apply font size to document root
  const applyFontSize = (size) => {
    document.documentElement.style.fontSize = `${size}%`;
    localStorage.setItem('accessibility-font-size', size.toString());
  };

  // Apply colorblind filters
  const applyColorblindFilter = (filter) => {
    const body = document.body;
    // Remove all existing filters
    body.classList.remove('accessibility-protanopia', 'accessibility-deuteranopia', 'accessibility-tritanopia', 'accessibility-monochrome');
    
    if (filter !== 'none') {
      body.classList.add(`accessibility-${filter}`);
    }
    localStorage.setItem('accessibility-colorblind-filter', filter);
  };

  // Apply high contrast
  const applyHighContrast = (enabled) => {
    const body = document.body;
    if (enabled) {
      body.classList.add('accessibility-high-contrast');
    } else {
      body.classList.remove('accessibility-high-contrast');
    }
    localStorage.setItem('accessibility-high-contrast', enabled.toString());
  };

  // Apply reduced motion
  const applyReducedMotion = (enabled) => {
    const body = document.body;
    if (enabled) {
      body.classList.add('accessibility-reduced-motion');
    } else {
      body.classList.remove('accessibility-reduced-motion');
    }
    localStorage.setItem('accessibility-reduced-motion', enabled.toString());
  };

  // Font size controls
  const increaseFontSize = () => {
    if (fontSize < 150) {
      const newSize = fontSize + 10;
      setFontSize(newSize);
      applyFontSize(newSize);
    }
  };

  const decreaseFontSize = () => {
    if (fontSize > 80) {
      const newSize = fontSize - 10;
      setFontSize(newSize);
      applyFontSize(newSize);
    }
  };

  const resetFontSize = () => {
    setFontSize(100);
    applyFontSize(100);
  };

  // Colorblind filter controls
  const toggleColorblindFilter = () => {
    const filters = ['none', 'protanopia', 'deuteranopia', 'tritanopia', 'monochrome'];
    const currentIndex = filters.indexOf(colorblindFilter);
    const nextFilter = filters[(currentIndex + 1) % filters.length];
    setColorblindFilter(nextFilter);
    applyColorblindFilter(nextFilter);
  };

  // High contrast toggle
  const toggleHighContrast = () => {
    const newContrast = !highContrast;
    setHighContrast(newContrast);
    applyHighContrast(newContrast);
  };

  // Reduced motion toggle
  const toggleReducedMotion = () => {
    const newMotion = !reducedMotion;
    setReducedMotion(newMotion);
    applyReducedMotion(newMotion);
  };

  // Reset all settings
  const resetAllSettings = () => {
    setFontSize(100);
    setColorblindFilter('none');
    setHighContrast(false);
    setReducedMotion(false);

    applyFontSize(100);
    applyColorblindFilter('none');
    applyHighContrast(false);
    applyReducedMotion(false);
  };

  const getColorblindFilterLabel = () => {
    const labels = {
      'none': 'Normal',
      'protanopia': 'Protanopia',
      'deuteranopia': 'Deuteranopia',
      'tritanopia': 'Tritanopia',
      'monochrome': 'Monochrome'
    };
    return labels[colorblindFilter];
  };

  return (
    <>
      <div className={cn('w-full', className)} data-sidebar-accessibility {...props}>
        {/* Header Button */}
        <Button
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full justify-between text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <div className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            Accessibility
          </div>
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>

        {/* Expanded Controls */}
        {isExpanded && (
          <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-md space-y-3">
            {/* Font Size Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Type className="h-3 w-3" />
                <span>Font: {fontSize}%</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={decreaseFontSize}
                  disabled={fontSize <= 80}
                  className="h-6 text-xs"
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFontSize}
                  className="h-6 text-xs"
                >
                  <RotateCcw className="h-3 w-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={increaseFontSize}
                  disabled={fontSize >= 150}
                  className="h-6 text-xs"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Vision Filters Section */}
            <div className="space-y-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Palette className="h-3 w-3" />
                <span>Vision</span>
              </div>
              <div className="space-y-1">
                <Button
                  variant={colorblindFilter !== 'none' ? 'default' : 'outline'}
                  size="sm"
                  onClick={toggleColorblindFilter}
                  className="w-full h-6 text-xs justify-start"
                >
                  <Eye className="h-3 w-3 mr-1" />
                  {getColorblindFilterLabel()}
                </Button>
                <Button
                  variant={highContrast ? 'default' : 'outline'}
                  size="sm"
                  onClick={toggleHighContrast}
                  className="w-full h-6 text-xs justify-start"
                >
                  <Focus className="h-3 w-3 mr-1" />
                  High Contrast
                </Button>
              </div>
            </div>

            {/* Reset Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={resetAllSettings}
              className="w-full h-6 text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset All
            </Button>
          </div>
        )}
      </div>

      {/* CSS Styles for accessibility filters */}
      <style>{`
        .accessibility-protanopia {
          filter: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"><defs><filter id="protanopia"><feColorMatrix type="matrix" values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0"/></filter></defs></svg>#protanopia');
        }
        .accessibility-deuteranopia {
          filter: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"><defs><filter id="deuteranopia"><feColorMatrix type="matrix" values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0"/></filter></defs></svg>#deuteranopia');
        }
        .accessibility-tritanopia {
          filter: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"><defs><filter id="tritanopia"><feColorMatrix type="matrix" values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0"/></filter></defs></svg>#tritanopia');
        }
        .accessibility-monochrome {
          filter: grayscale(100%);
        }
        .accessibility-high-contrast {
          filter: contrast(150%) brightness(110%);
        }
        .accessibility-reduced-motion * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      `}</style>
    </>
  );
}