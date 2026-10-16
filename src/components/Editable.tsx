import { useEffect, useRef } from 'react';
import styles from './Editable.module.css';

export interface EditableProps {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  className?: string;
}

export function Editable({ value, onChange, placeholder, className }: EditableProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value]);

  return (
    <div
      ref={ref}
      contentEditable
      className={`${styles.editable} ${className ?? ''}`}
      data-placeholder={placeholder}
      onInput={(e) => {
        const text = e.currentTarget.textContent ?? '';
        onChange(text);
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = (e.clipboardData?.getData('text/plain') ?? '').replace(/\r\n/g, '\n');
        document.execCommand('insertText', false, text);
      }}
    />
  );
}
