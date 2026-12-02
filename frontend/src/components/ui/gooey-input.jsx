import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Sparkles } from 'lucide-react';

export const GooeyInput = ({
  placeholder = "Search...",
  value: controlledValue,
  onChange,
  onSubmit,
  onFocus,
  onBlur,
  className = "",
  style = {},
}) => {
  const [internalValue, setInternalValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef(null);

  const value = controlledValue !== undefined ? controlledValue : internalValue;

  const handleChange = (e) => {
    if (controlledValue === undefined) {
      setInternalValue(e.target.value);
    }
    if (onChange) onChange(e);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (controlledValue === undefined) {
      setInternalValue('');
    }
    if (onChange) {
      onChange({ target: { value: '' } });
    }
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && onSubmit) {
      onSubmit(e, value);
    }
  };

  return (
    <div
      className={`gooey-input-wrapper ${className}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        ...style,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* SVG Gooey / Liquid Filter Definition */}
      <svg
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <defs>
          <filter id="gooey-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Gooey Liquid Droplets (Elastic floating blobs behind/around the input) */}
      <div
        style={{
          position: 'absolute',
          inset: '-3px',
          filter: 'url(#gooey-filter)',
          pointerEvents: 'none',
          zIndex: 0,
          opacity: isFocused || isHovered ? 1 : 0.6,
          transition: 'opacity 0.3s ease',
        }}
      >
        {/* Main Base Pill */}
        <motion.div
          animate={{
            borderRadius: isFocused ? '24px' : '18px',
            scale: isFocused ? 1.015 : 1,
          }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          style={{
            width: '100%',
            height: '100%',
            background: 'var(--surface-elevated)',
            border: isFocused ? '1.5px solid var(--primary)' : '1px solid var(--border)',
          }}
        />

        {/* Liquid Blob Left */}
        <motion.div
          animate={{
            x: isFocused ? -6 : isHovered ? -3 : 0,
            scale: isFocused ? 1.25 : isHovered ? 1.1 : 0.85,
            opacity: isFocused || isHovered ? 0.9 : 0.3,
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          style={{
            position: 'absolute',
            left: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            background: 'var(--primary-light)',
          }}
        />

        {/* Liquid Blob Right */}
        <motion.div
          animate={{
            x: isFocused ? 6 : isHovered ? 3 : 0,
            scale: isFocused ? 1.25 : isHovered ? 1.1 : 0.85,
            opacity: isFocused || isHovered ? 0.9 : 0.3,
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          style={{
            position: 'absolute',
            right: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            background: 'var(--accent-light)',
          }}
        />
      </div>

      {/* Input Core Container */}
      <motion.div
        animate={{
          boxShadow: isFocused
            ? '0 0 0 3px var(--primary-light), var(--card-shadow-hover)'
            : isHovered
            ? 'var(--card-shadow-hover)'
            : 'var(--card-shadow)',
          borderColor: isFocused
            ? 'var(--primary)'
            : isHovered
            ? 'var(--border-hover)'
            : 'var(--border)',
        }}
        transition={{ duration: 0.2 }}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '0 12px',
          height: '38px',
          minWidth: '220px',
          borderRadius: '20px',
          background: 'var(--surface-elevated)',
          border: '1px solid var(--border)',
          zIndex: 1,
          transition: 'border-color 0.2s, background-color 0.2s',
        }}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Search Icon with spring rotation */}
        <motion.div
          animate={{
            scale: isFocused ? 1.1 : 1,
            color: isFocused ? 'var(--primary)' : 'var(--text-muted)',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Search size={15} />
        </motion.div>

        {/* Actual Input */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={(e) => {
            setIsFocused(true);
            if (onFocus) onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            if (onBlur) onBlur(e);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: '13px',
            fontFamily: 'var(--font-sans)',
            color: 'var(--text-primary)',
            padding: 0,
            width: '100%',
          }}
        />

        {/* Clear Button or ⌘K Shortcut Hint */}
        {value ? (
          <motion.button
            type="button"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleClear}
            style={{
              border: 'none',
              background: 'var(--surface-secondary)',
              color: 'var(--text-muted)',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
            title="Clear search"
          >
            <X size={11} />
          </motion.button>
        ) : (
          <kbd
            style={{
              fontSize: '10px',
              padding: '1px 5px',
              borderRadius: '4px',
              background: 'var(--surface-secondary)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          >
            ⌘K
          </kbd>
        )}
      </motion.div>
    </div>
  );
};

export default GooeyInput;
