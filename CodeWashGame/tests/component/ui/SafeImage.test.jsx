import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SafeImage from '../../../src/components/ui/SafeImage';

describe('SafeImage', () => {
  it('affiche la boîte de remplacement quand il n’y a pas de src', () => {
    render(<SafeImage alt="logo" />);
    expect(screen.getByText('logo')).toBeInTheDocument();
    expect(screen.getByText('📦')).toBeInTheDocument();
  });

  it('affiche une image quand src est fourni', () => {
    render(<SafeImage src="/a.png" alt="logo" />);
    expect(screen.getByRole('img', { name: 'logo' })).toHaveAttribute(
      'src',
      '/a.png',
    );
  });
});
